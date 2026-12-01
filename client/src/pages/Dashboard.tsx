import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import apiRequest from "../services/api";
import type {
  BackendReading,
  Reading,
  ReadingFormData,
  ReadingsResponse,
  ReportResponse,
  ReportType,
} from "../types/dashboard";
import { getToday } from "../utils/dashboard";
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import DateSelector from "../components/DateSelector";
import StatsGrid from "../components/StatsGrid";
import ReportsSection from "../components/ReportsSection";
import DailyReadingsTable from "../components/DailyReadingsTable";
import ReadingModal from "../components/ReadingModal";

const toReading = (item: BackendReading): Reading => ({
  id: item.id,
  date: item.reading_date.slice(0, 10),
  slot: item.slot,
  value: Number(item.glucose_value),
});

export default function Dashboard() {
  const navigate = useNavigate();
  const [readings, setReadings] = useState<Reading[]>([]);
  const [reportData, setReportData] = useState<ReportResponse | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportRefresh, setReportRefresh] = useState(0);
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [reportType, setReportType] = useState<ReportType>("daily");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<ReadingFormData>({
    date: getToday(),
    slot: "",
    value: "",
  });

  const fetchReadings = async () => {
    try {
      setPageError("");
      const result = await apiRequest<ReadingsResponse>("/readings");
      setReadings(result.readings.map(toReading));
    } catch (err: unknown) {
      setPageError(
        err instanceof Error ? err.message : "Unable to fetch readings.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login", { replace: true });
      return;
    }
    void fetchReadings();
  }, []);

  useEffect(() => {
    const fetchReport = async () => {
      if (!localStorage.getItem("token")) return;
      try {
        setReportLoading(true);
        setReportError("");
        const endpoint =
          reportType === "daily"
            ? `/reports/daily?date=${selectedDate}`
            : reportType === "mtd"
              ? `/reports/mtd?date=${selectedDate}`
              : `/reports/previous-month?date=${selectedDate}`;
        const result = await apiRequest<ReportResponse>(endpoint);
        setReportData(result);
      } catch (err: unknown) {
        setReportData(null);
        setReportError(
          err instanceof Error ? err.message : "Unable to fetch report.",
        );
      } finally {
        setReportLoading(false);
      }
    };
    void fetchReport();
  }, [reportType, selectedDate, reportRefresh]);

  const dailyReadings = readings.filter((item) => item.date === selectedDate);
  const reportReadings = (reportData?.readings ?? []).map(toReading);
  const totalReadings = reportData?.statistics.total_readings ?? 0;
  const highest = reportData?.statistics.highest ?? 0;
  const lowest = reportData?.statistics.lowest ?? 0;
  const average =
    reportData?.statistics.average != null
      ? Number(reportData.statistics.average).toFixed(1)
      : "0.0";

  const openAddForm = () => {
    setEditId(null);
    setFormData({ date: selectedDate, slot: "", value: "" });
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { date, slot, value } = formData;
    if (!value.trim()) {
      setError("Please enter a glucose value.");
      return;
    }
    const glucoseValue = Number(value);
    if (
      !Number.isInteger(glucoseValue) ||
      glucoseValue < 40 ||
      glucoseValue > 600
    ) {
      setError("Value must be between 40 and 600 mg/dl.");
      return;
    }
    if (date > getToday()) {
      setError("Date cannot be in the future.");
      return;
    }
    if (!slot) {
      setError("Please select a time slot.");
      return;
    }
    const duplicate = readings.some(
      (item) => item.date === date && item.slot === slot && item.id !== editId,
    );
    if (duplicate) {
      setError(`You already have a ${slot} reading for this date.`);
      return;
    }
    if (
      editId === null &&
      readings.filter((item) => item.date === date).length >= 4
    ) {
      setError("You can add only 4 readings per day.");
      return;
    }
    try {
      setError("");
      setSaving(true);
      const payload = { reading_date: date, slot, glucose_value: glucoseValue };
      if (editId !== null)
        await apiRequest(`/readings/${editId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      else
        await apiRequest("/readings", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      await fetchReadings();
      setReportRefresh((current) => current + 1);
      setShowForm(false);
      setEditId(null);
      setError("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to save reading.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (reading: Reading) => {
    setEditId(reading.id);
    setFormData({
      date: reading.date,
      slot: reading.slot,
      value: String(reading.value),
    });
    setError("");
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this reading?"))
      return;
    try {
      setPageError("");
      await apiRequest(`/readings/${id}`, { method: "DELETE" });
      await fetchReadings();
      setReportRefresh((current) => current + 1);
    } catch (err: unknown) {
      setPageError(
        err instanceof Error ? err.message : "Unable to delete reading.",
      );
    }
  };

  const logout = () => navigate("/logout");
  const showReports = () => {
    setReportType("daily");
    document.getElementById("reports")?.scrollIntoView({ behavior: "smooth" });
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7FC]">
        <p className="text-[#7C3AED] font-semibold">
          Loading your dashboard...
        </p>
      </div>
    );

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar onShowReports={showReports} />
      <main className="flex-1 p-5 md:p-8 overflow-x-hidden">
        <DashboardHeader onAdd={openAddForm} onLogout={logout} />
        {pageError && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-6 flex justify-between items-center">
            <p className="text-sm">{pageError}</p>
            <button onClick={() => setPageError("")} className="text-red-500">
              <X size={18} />
            </button>
          </div>
        )}
        <DateSelector value={selectedDate} onChange={setSelectedDate} />
        <StatsGrid
          total={totalReadings}
          highest={highest}
          lowest={lowest}
          average={average}
        />
        <ReportsSection
          reportType={reportType}
          onReportTypeChange={setReportType}
          selectedDate={selectedDate}
          readings={reportReadings}
          highest={highest}
          lowest={lowest}
          average={average}
          loading={reportLoading}
          error={reportError}
        />
        <DailyReadingsTable
          date={selectedDate}
          readings={dailyReadings}
          onAdd={openAddForm}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </main>
      <ReadingModal
        open={showForm}
        editMode={editId !== null}
        formData={formData}
        error={error}
        saving={saving}
        onClose={() => setShowForm(false)}
        onSubmit={handleSubmit}
        onChange={setFormData}
      />
    </div>
  );
}

import { Droplet } from "lucide-react";
import type { Reading, ReportType } from "../types/dashboard";
import { formatDate } from "../utils/dashboard";

interface Props {
  reportType: ReportType;
  onReportTypeChange: (type: ReportType) => void;
  selectedDate: string;
  readings: Reading[];
  highest: number;
  lowest: number;
  average: string;
  loading: boolean;
  error: string;
}

export default function ReportsSection({ reportType, onReportTypeChange, selectedDate, readings, highest, lowest, average, loading, error }: Props) {
  return (
    <section id="reports" className="bg-white rounded-xl border border-[#E5E1EF] p-5 mb-8">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h3 className="text-lg font-bold text-gray-800">Glucose Reports</h3>
        <select value={reportType} onChange={(e) => onReportTypeChange(e.target.value as ReportType)} className="border border-gray-300 rounded-lg p-2 text-sm outline-none focus:border-[#7C3AED]">
          <option value="daily">Daily Report</option>
          <option value="mtd">Month-to-date</option>
          <option value="monthly">Previous Month</option>
        </select>
      </div>
      <p className="text-sm text-gray-500 mb-5">
        {reportType === "daily" ? `Report for ${formatDate(selectedDate)}` : reportType === "mtd" ? `Month-to-date until ${formatDate(selectedDate)}` : "Report for the previous month"}
      </p>
      {loading ? <p className="text-center py-8 text-[#7C3AED]">Loading report...</p> : error ? <p className="text-center py-8 text-red-500">{error}</p> : readings.length === 0 ? (
        <div className="text-center py-10">
          <Droplet className="mx-auto text-gray-300 mb-3" size={35} />
          <p className="text-gray-500">No readings available for this period.</p>
          <p className="text-sm text-gray-400 mt-1">Add a reading to see your report.</p>
        </div>
      ) : <>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
          {[{ label: "Highest", value: highest }, { label: "Lowest", value: lowest }, { label: "Average", value: average }].map((stat) => (
            <div key={stat.label} className="bg-[#F8F7FC] p-4 rounded-xl">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <h4 className="text-2xl font-bold mt-2 text-gray-800">{stat.value} <span className="text-sm font-normal">mg/dl</span></h4>
            </div>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="border-b text-gray-500 text-sm"><th className="py-3 px-3">Date</th><th className="py-3 px-3">Time Slot</th><th className="py-3 px-3">Glucose Value</th></tr></thead>
            <tbody>{readings.map((reading) => <tr key={reading.id} className="border-b last:border-0">
              <td className="py-4 px-3 text-sm text-gray-700">{formatDate(reading.date)}</td>
              <td className="py-4 px-3 text-sm text-gray-700">{reading.slot}</td>
              <td className="py-4 px-3 font-semibold text-gray-800">{reading.value} mg/dl</td>
            </tr>)}</tbody>
          </table>
        </div>
      </>}
    </section>
  );
}

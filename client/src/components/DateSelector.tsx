import { CalendarDays } from "lucide-react";
import { getToday } from "../utils/dashboard";

interface Props { value: string; onChange: (value: string) => void; }

export default function DateSelector({ value, onChange }: Props) {
  return (
    <div className="bg-white p-5 rounded-xl border border-[#E5E1EF] mb-6">
      <label className="text-sm font-medium text-gray-600">Select Date</label>
      <div className="flex items-center gap-3 mt-2">
        <CalendarDays className="text-[#7C3AED]" size={20} />
        <input type="date" value={value} max={getToday()} onChange={(e) => onChange(e.target.value)} className="outline-none text-gray-700" />
      </div>
    </div>
  );
}

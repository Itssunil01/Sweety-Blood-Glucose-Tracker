import { Pencil, Trash2 } from "lucide-react";
import type { Reading } from "../types/dashboard";
import { formatDate } from "../utils/dashboard";

interface Props {
  date: string;
  readings: Reading[];
  onAdd: () => void;
  onEdit: (reading: Reading) => void;
  onDelete: (id: number) => void;
}

export default function DailyReadingsTable({ date, readings, onAdd, onEdit, onDelete }: Props) {
  return (
    <section className="bg-white rounded-xl border border-[#E5E1EF] p-5">
      <div className="flex justify-between items-center mb-5">
        <div><h3 className="text-lg font-bold text-gray-800">Daily Readings</h3><p className="text-sm text-gray-500 mt-1">{formatDate(date)}</p></div>
        <span className="text-sm text-[#7C3AED] font-medium">{readings.length}/4 Readings</span>
      </div>
      {readings.length === 0 ? <div className="text-center py-10">
        <p className="text-gray-500">No readings added for this date.</p>
        <button onClick={onAdd} className="text-[#7C3AED] font-semibold text-sm mt-3">+ Add your first reading</button>
      </div> : <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr className="border-b text-gray-500 text-sm"><th className="py-3 px-3">Time Slot</th><th className="py-3 px-3">Glucose Value</th><th className="py-3 px-3">Actions</th></tr></thead>
          <tbody>{readings.map((reading) => <tr key={reading.id} className="border-b last:border-0">
            <td className="py-4 px-3 text-gray-700 text-sm">{reading.slot}</td>
            <td className="py-4 px-3 font-semibold text-gray-800">{reading.value} mg/dl</td>
            <td className="py-4 px-3"><div className="flex gap-3">
              <button onClick={() => onEdit(reading)} className="text-[#7C3AED] hover:text-[#6D28D9]" title="Edit"><Pencil size={18} /></button>
              <button onClick={() => onDelete(reading.id)} className="text-red-500 hover:text-red-700" title="Delete"><Trash2 size={18} /></button>
            </div></td>
          </tr>)}</tbody>
        </table>
      </div>}
    </section>
  );
}

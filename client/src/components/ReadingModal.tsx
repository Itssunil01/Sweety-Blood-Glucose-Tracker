import type { FormEvent } from "react";
import { X } from "lucide-react";
import type { ReadingFormData } from "../types/dashboard";
import { getToday, slots } from "../utils/dashboard";

interface Props {
  open: boolean;
  editMode: boolean;
  formData: ReadingFormData;
  error: string;
  saving: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onChange: (data: ReadingFormData) => void;
}

export default function ReadingModal({ open, editMode, formData, error, saving, onClose, onSubmit, onChange }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">{editMode ? "Edit Reading" : "Add Reading"}</h3>
          <button onClick={onClose} disabled={saving}><X className="text-gray-500" /></button>
        </div>
        <form onSubmit={onSubmit} className="space-y-5">
          <div><label className="block text-sm font-medium mb-2">Date</label>
            <input type="date" max={getToday()} value={formData.date} required onChange={(e) => onChange({ ...formData, date: e.target.value })} className="w-full border rounded-xl p-3 outline-none focus:border-[#7C3AED]" />
          </div>
          <div><label className="block text-sm font-medium mb-2">Time Slot</label>
            <select value={formData.slot} required onChange={(e) => onChange({ ...formData, slot: e.target.value })} className="w-full border rounded-xl p-3 outline-none focus:border-[#7C3AED]">
              <option value="">Select time slot</option>{slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </div>
          <div><label className="block text-sm font-medium mb-2">Glucose Value (mg/dl)</label>
            <input type="number" min="40" max="600" step="1" value={formData.value} required onChange={(e) => onChange({ ...formData, value: e.target.value })} placeholder="Enter glucose value" className="w-full border rounded-xl p-3 outline-none focus:border-[#7C3AED]" />
          </div>
          {error && <p className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">{error}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={onClose} disabled={saving} className="flex-1 border border-gray-300 py-3 rounded-xl text-gray-600 disabled:opacity-60">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 bg-[#7C3AED] text-white py-3 rounded-xl hover:bg-[#6D28D9] disabled:opacity-60">{saving ? "Saving..." : editMode ? "Update" : "Save Reading"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

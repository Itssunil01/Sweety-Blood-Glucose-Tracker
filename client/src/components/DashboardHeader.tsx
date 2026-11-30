import { LogOut, Plus } from "lucide-react";

interface Props { onAdd: () => void; onLogout: () => void; }

export default function DashboardHeader({ onAdd, onLogout }: Props) {
  return (
    <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Track your daily blood glucose levels.</p>
      </div>
      <button onClick={onLogout} className="md:hidden text-gray-600"><LogOut size={22} /></button>
      <button onClick={onAdd} className="flex items-center gap-2 bg-[#7C3AED] text-white px-5 py-3 rounded-xl hover:bg-[#6D28D9]">
        <Plus size={19} />Add Reading
      </button>
    </header>
  );
}

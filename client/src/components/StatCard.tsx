import type { StatCardProps } from "../types/dashboard";

export default function StatCard({ title, value, icon }: StatCardProps) {
  return (
    <div className="bg-white border border-[#E5E1EF] rounded-xl p-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{title}</p>
        <div className="bg-[#EDE9FE] text-[#7C3AED] p-2 rounded-lg">{icon}</div>
      </div>
      <h3 className="text-2xl font-bold text-gray-800 mt-4">{value}</h3>
    </div>
  );
}

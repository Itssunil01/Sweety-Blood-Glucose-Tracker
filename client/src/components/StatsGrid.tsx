import { ClipboardList, Droplet, HeartPulse } from "lucide-react";
import StatCard from "./StatCard";

interface Props { total: number; highest: number; lowest: number; average: string; }

export default function StatsGrid({ total, highest, lowest, average }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
      <StatCard title="Total Readings" value={total} icon={<Droplet size={22} />} />
      <StatCard title="Highest Reading" value={highest ? `${highest} mg/dl` : "--"} icon={<HeartPulse size={22} />} />
      <StatCard title="Lowest Reading" value={lowest ? `${lowest} mg/dl` : "--"} icon={<Droplet size={22} />} />
      <StatCard title="Average Reading" value={total ? `${average} mg/dl` : "--"} icon={<ClipboardList size={22} />} />
    </div>
  );
}

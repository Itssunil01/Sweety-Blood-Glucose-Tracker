import {
  ClipboardList,
  HeartPulse,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

interface SidebarProps {
  onLogout: () => void;
  onShowReports: () => void;
}

export default function Sidebar({ onLogout, onShowReports }: SidebarProps) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };
  return (
    <aside className="w-64 bg-white border-r border-[#E5E1EF] p-6 hidden md:flex flex-col">
      <div className="flex items-center gap-3 mb-12">
        <div className="bg-[#7C3AED] text-white p-2 rounded-xl">
          <HeartPulse size={26} />
        </div>
        <h1 className="text-2xl font-bold text-[#7C3AED]">Sweety</h1>
      </div>
      <nav className="space-y-3">
        <button className="flex items-center gap-3 w-full p-3 rounded-xl bg-[#EDE9FE] text-[#7C3AED] font-semibold">
          <LayoutDashboard size={20} />
          Dashboard
        </button>
        <button
          onClick={onShowReports}
          className="flex items-center gap-3 w-full p-3 rounded-xl text-gray-600 hover:bg-[#F8F7FC]"
        >
          <ClipboardList size={20} />
          Reports
        </button>
      </nav>
      <div className="mt-auto">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 text-gray-600 p-3 hover:text-red-500"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </aside>
  );
}

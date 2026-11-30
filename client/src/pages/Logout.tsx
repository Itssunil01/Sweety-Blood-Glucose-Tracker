
import { useNavigate } from "react-router-dom";
import { HeartPulse, LogOut, ArrowLeft } from "lucide-react";

function Logout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear authentication data when backend auth is implemented
    localStorage.removeItem("token");

    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center p-4">

      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-md border border-[#E5E1EF] text-center">

        {/* Logo */}
        <div className="flex justify-center mb-5">
          <div className="bg-[#7C3AED] text-white p-3 rounded-xl">
            <HeartPulse size={35} />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-[#7C3AED]">
          Sweety
        </h1>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">
          Ready to leave?
        </h2>

        <p className="text-gray-500 text-sm mt-3">
          Are you sure you want to logout from your account?
        </p>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full mt-7 bg-[#7C3AED] text-white py-3 rounded-xl font-semibold hover:bg-[#6D28D9] transition flex items-center justify-center gap-2"
        >
          <LogOut size={18} />
          Yes, Logout
        </button>

        {/* Cancel Button */}
        <button
          onClick={() => navigate("/dashboard")}
          className="w-full mt-3 border border-gray-300 text-gray-600 py-3 rounded-xl hover:bg-gray-50 flex items-center justify-center gap-2"
        >
          <ArrowLeft size={18} />
          Cancel
        </button>

      </div>
    </div>
  );
}

export default Logout;

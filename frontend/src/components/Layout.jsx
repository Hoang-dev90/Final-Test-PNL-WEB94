import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

const MarqueeContent = () => (
  <>
    <span>Hệ thống quản lý trường học</span>
    <span style={{ display: "inline-block", width: 100 }} />
    <span>Lê Đình Hoàng</span>
    <span style={{ display: "inline-block", width: 100 }} />
    <span>dinhhoang0211@gmail.com</span>
    <span style={{ display: "inline-block", width: 100 }} />
  </>
);

export default function Layout() {
  const now = useClock();
  const dateStr = now.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
  const timeStr = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return (
    <div className="min-h-screen">
      {/* ── Header ── */}
      <header className="fixed top-0 left-0 right-0 z-[200] flex items-center pr-5 h-14 bg-white shadow-sm border-b border-gray-100">

        {/* Thanh màu gradient nhỏ ở đáy header */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#4361ee] via-[#7b2ff7] to-[#f72585] animate-gradient-x [background-size:200%_200%]" />

        {/* Trái: Logo + đồng hồ */}
        <div className="flex items-center gap-3 px-4 border-r border-gray-200 h-full flex-shrink-0">
          <a href="/" className="flex items-center gap-2.5 no-underline">
            {/* Logo image */}
            <img
              src="/school-logo.jpg"
              alt="School Logo"
              className="w-[54px] h-[54px] rounded-lg object-cover flex-shrink-0 animate-logo-glow"
            />
            {/* Gradient text */}
            <span
              className="font-bold text-[15px] bg-clip-text text-transparent"
              style={{ backgroundImage: "linear-gradient(90deg, #4361ee, #7b2ff7)" }}
            >
              School System
            </span>
          </a>
          <div className="text-[13px] font-semibold text-gray-700 border-l border-gray-200 pl-3 whitespace-nowrap tabular">
            {dateStr}&nbsp;&nbsp;{timeStr}
          </div>
        </div>

        {/* Giữa: Marquee trong khung */}
        <div className="w-[200px] overflow-hidden ml-4 pl-4 h-[30px] flex items-center">
          <div className="flex whitespace-nowrap animate-marquee text-[15px] text-gray-500">
            <MarqueeContent />
            <MarqueeContent />
          </div>
        </div>

        {/* Phải: User */}
        <div className="flex items-center gap-2.5 flex-shrink-0 ml-auto">
          {/* Avatar gradient */}
          <div
            className="w-[34px] h-[34px] rounded-full flex items-center justify-center text-sm font-bold text-white animate-gradient-x [background-size:200%_200%]"
            style={{ background: "linear-gradient(135deg, #4361ee, #7b2ff7)" }}
          >
            A
          </div>
          <span className="text-sm font-semibold text-gray-900">Admin</span>
          {/* Badge gradient + glow */}
          <span
            className="text-white text-[11px] font-bold px-2 py-0.5 rounded tracking-wide animate-badge-glow animate-gradient-x [background-size:200%_200%]"
            style={{ background: "linear-gradient(90deg, #16a34a, #0d9488, #059669)" }}
          >
            ADMIN
          </span>
        </div>
      </header>

      <Sidebar />

      <main className="fixed top-14 left-[220px] right-0 bottom-0 overflow-y-auto bg-[#f5f6fa]">
        <Outlet />
      </main>
    </div>
  );
}

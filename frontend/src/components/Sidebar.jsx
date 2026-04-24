import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

const IconChart = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);
const IconClass = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);
const IconStudent = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const IconTeacher = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
  </svg>
);
const IconData = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
  </svg>
);
const IconPosition = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);
const IconChevron = ({ open }) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
    style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const navBase = "flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium cursor-pointer transition-all duration-200 border-l-[3px] select-none no-underline";
const navInactive = "text-gray-500 border-transparent hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-primary";
const navActive = "bg-gradient-to-r from-[#eef2ff] to-[#f0ebff] text-primary border-primary font-semibold shadow-[inset_0_0_0_1px_rgba(67,97,238,0.08)]";

export default function Sidebar() {
  const location = useLocation();
  const [dataOpen, setDataOpen] = useState(location.pathname.startsWith("/teacher-positions"));

  return (
    <div className="w-[220px] min-w-[220px] bg-white border-r border-gray-100 h-screen overflow-y-auto pt-14 flex flex-col fixed top-0 left-0 z-[99] shadow-[2px_0_12px_rgba(67,97,238,0.06)]">
      <nav className="py-3 flex-1">

        {/* Thống kê */}
        <div className={`${navBase} ${navInactive}`}>
          <span className="flex items-center w-[18px] flex-shrink-0"><IconChart /></span>
          <span className="flex-1">Thống kê</span>
        </div>

        {/* Lớp học */}
        <div className={`${navBase} ${navInactive} justify-between`}>
          <div className="flex items-center gap-2.5">
            <span className="flex items-center w-[18px] flex-shrink-0"><IconClass /></span>
            <span>Lớp học</span>
          </div>
          <IconChevron open={false} />
        </div>

        {/* Học sinh */}
        <div className={`${navBase} ${navInactive} justify-between`}>
          <div className="flex items-center gap-2.5">
            <span className="flex items-center w-[18px] flex-shrink-0"><IconStudent /></span>
            <span>Học sinh</span>
          </div>
          <IconChevron open={false} />
        </div>

        {/* Giáo viên */}
        <NavLink
          to="/teachers"
          className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
        >
          <span className="flex items-center w-[18px] flex-shrink-0"><IconTeacher /></span>
          <span className="flex-1">Giáo viên</span>
        </NavLink>

        {/* Dữ liệu */}
        <div
          className={`${navBase} justify-between ${dataOpen ? "text-gray-900 bg-gray-50 border-transparent" : navInactive}`}
          onClick={() => setDataOpen((v) => !v)}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex items-center w-[18px] flex-shrink-0"><IconData /></span>
            <span>Dữ liệu</span>
          </div>
          <IconChevron open={dataOpen} />
        </div>

        {dataOpen && (
          <div className="bg-gray-50">
            <NavLink
              to="/teacher-positions"
              className={({ isActive }) =>
                `flex items-center gap-2.5 pl-11 pr-5 py-2 text-[13px] font-medium border-l-[3px] no-underline transition-all duration-150 ${
                  isActive
                    ? "bg-gradient-to-r from-[#eef2ff] to-[#f0ebff] text-primary border-primary font-semibold"
                    : "text-gray-500 border-transparent hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-primary"
                }`
              }
            >
              <span className="flex items-center"><IconPosition /></span>
              Vị trí công tác
            </NavLink>
          </div>
        )}

      </nav>
    </div>
  );
}

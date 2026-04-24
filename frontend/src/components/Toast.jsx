import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const ICONS = {
  success: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  error: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

const STYLES = {
  success: "bg-gradient-to-r from-green-500 to-emerald-500 shadow-green-200",
  error:   "bg-gradient-to-r from-red-500 to-rose-500 shadow-red-200",
};

export default function Toast({ message, type = "success", onClose }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = setTimeout(() => setLeaving(true), 2700);
    const closeTimer = setTimeout(onClose, 3000);
    return () => { clearTimeout(leaveTimer); clearTimeout(closeTimer); };
  }, [onClose]);

  const handleClose = () => { setLeaving(true); setTimeout(onClose, 300); };

  return createPortal(
    <div className={`fixed top-20 left-1/2 -translate-x-1/2 z-[99999] flex items-center gap-3 px-5 py-4 rounded-xl text-white text-[14px] font-medium shadow-2xl min-w-[300px] max-w-[420px] ${STYLES[type]} ${leaving ? "animate-fade-out" : "animate-slide-in-right"}`}>
      <span className="flex-shrink-0">{ICONS[type]}</span>
      <span className="flex-1 leading-snug">{message}</span>
      <button onClick={handleClose}
        className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors cursor-pointer border-none text-white text-[11px]">
        ✕
      </button>
    </div>,
    document.body
  );
}

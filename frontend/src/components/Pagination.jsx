const PAGE_SIZES = [10, 20, 50, 100];

export default function Pagination({ page, totalPages, total, pageSize, onPageChange, onPageSizeChange }) {
  const pages = [];
  const left = Math.max(1, page - 2);
  const right = Math.min(totalPages || 1, page + 2);
  for (let i = left; i <= right; i++) pages.push(i);

  const btnBase = "min-w-[30px] h-[30px] border border-gray-200 bg-white rounded-[5px] cursor-pointer text-[13px] text-gray-700 transition-all duration-150 px-2 flex items-center justify-center hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed";
  const btnActive = "!bg-primary !text-white !border-primary";

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-white">
      {/* Tổng */}
      <span className="text-[13px] text-gray-500">
        Tổng: <strong className="text-gray-900 font-semibold">{total}</strong>
      </span>

      {/* Các trang */}
      <div className="flex items-center gap-1">
        <button className={btnBase} onClick={() => onPageChange(page - 1)} disabled={page === 1}>‹</button>

        {left > 1 && (
          <>
            <button className={btnBase} onClick={() => onPageChange(1)}>1</button>
            {left > 2 && <span className="px-1 text-gray-400">…</span>}
          </>
        )}

        {pages.map((p) => (
          <button key={p} className={`${btnBase} ${p === page ? btnActive : ""}`} onClick={() => onPageChange(p)}>
            {p}
          </button>
        ))}

        {right < (totalPages || 1) && (
          <>
            {right < (totalPages || 1) - 1 && <span className="px-1 text-gray-400">…</span>}
            <button className={btnBase} onClick={() => onPageChange(totalPages)}>{totalPages}</button>
          </>
        )}

        <button className={btnBase} onClick={() => onPageChange(page + 1)} disabled={page === totalPages || !totalPages}>›</button>
      </div>

      {/* Số trang */}
      <select
        className="h-[30px] border border-gray-200 rounded-[5px] px-2 text-[13px] text-gray-700 bg-white cursor-pointer outline-none focus:border-primary"
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
      >
        {PAGE_SIZES.map((s) => (
          <option key={s} value={s}>{s} / trang</option>
        ))}
      </select>
    </div>
  );
}

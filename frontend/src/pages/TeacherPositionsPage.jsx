import { useState, useEffect, useCallback } from "react";
import { getTeacherPositions, createTeacherPosition, updateTeacherPosition, deleteTeacherPosition } from "../services/positionService";
import Toast from "../components/Toast";

const defaultForm = { name: "", code: "", des: "", isActive: true };
const inputCls = "w-full px-3 py-2 border border-gray-200 rounded-md text-[13px] text-gray-900 bg-white transition-all focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10";

export default function TeacherPositionsPage() {
  const [positions,   setPositions]  = useState([]);
  const [showModal,   setShowModal]  = useState(false);
  const [editTarget,  setEditTarget] = useState(null); // null = tạo mới, object = chỉnh sửa
  const [form,        setForm]       = useState(defaultForm);
  const [loading,     setLoading]    = useState(false);
  const [submitting,  setSubmitting] = useState(false);
  const [deleting,    setDeleting]   = useState(null); // id đang xóa
  const [error,       setError]      = useState("");
  const [selectedId,  setSelectedId] = useState(null);
  const [search,      setSearch]     = useState("");
  const [toast,       setToast]      = useState(null);
  const [confirmDel,  setConfirmDel] = useState(null); // position cần confirm xóa

  const showToast = (message, type = "success") => setToast({ message, type });
  const closeToast = useCallback(() => setToast(null), []);

  const fetchPositions = async () => {
    setLoading(true);
    try { const res = await getTeacherPositions(); setPositions(res.data.data); }
    finally { setLoading(false); }
  };

  useEffect(() => { (async () => { await fetchPositions(); })(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm(defaultForm);
    setError("");
    setShowModal(true);
  };

  const openEdit = (p, e) => {
    e.stopPropagation();
    setEditTarget(p);
    setForm({ name: p.name, code: p.code, des: p.des || "", isActive: p.isActive });
    setError("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitting(true); setError("");

    if (!editTarget) {
      // Tạo mới — check tên trùng frontend
      const dup = positions.find((p) => p.name.trim().toLowerCase() === form.name.trim().toLowerCase());
      if (dup) {
        const msg = `Tên chức vụ "${form.name}" đã tồn tại`;
        setError(msg); showToast(msg, "error"); setSubmitting(false); return;
      }
    }

    try {
      if (editTarget) {
        await updateTeacherPosition(editTarget._id, form);
        showToast("Cập nhật chức vụ thành công!");
      } else {
        await createTeacherPosition(form);
        showToast("Tạo vị trí công tác thành công!");
      }
      setShowModal(false);
      setForm(defaultForm);
      await fetchPositions();
    } catch (err) {
      const msg = err.response?.data?.message || (editTarget ? "Cập nhật thất bại" : "Tạo chức vụ thất bại");
      setError(msg); showToast(msg, "error");
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (p, e) => {
    e.stopPropagation();
    setConfirmDel(p);
  };

  const confirmDelete = async () => {
    if (!confirmDel) return;
    setDeleting(confirmDel._id);
    try {
      await deleteTeacherPosition(confirmDel._id);
      setConfirmDel(null);
      if (selectedId === confirmDel._id) setSelectedId(null);
      await fetchPositions();
      showToast("Xóa chức vụ thành công!");
    } catch (err) {
      const msg = err.response?.data?.message || "Xóa thất bại";
      showToast(msg, "error");
      setConfirmDel(null);
    } finally { setDeleting(null); }
  };

  const filtered = positions.filter((p) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return p.name?.toLowerCase().includes(q) || p.code?.toLowerCase().includes(q);
  });

  return (
    <div className="p-5">
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}

      <div className="text-[15px] font-semibold text-gray-900 mb-4 pb-3 border-b border-gray-200">Vị trí công tác</div>

      {/* Toolbar */}
      <div className="flex items-center justify-end gap-2.5 mb-3">
        <div className="flex items-center gap-2 border border-gray-200 rounded-md px-3 py-[7px] bg-white w-56 focus-within:border-primary transition-colors">
          <span className="text-gray-400 text-sm">🔍</span>
          <input className="border-none outline-none text-[13px] text-gray-900 bg-transparent w-full placeholder:text-gray-400"
            placeholder="Tìm kiếm thông tin" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button onClick={fetchPositions}
          className="flex items-center gap-1.5 px-3.5 py-[7px] rounded-md text-[13px] font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">
          ↻ Tải lại
        </button>
        <button onClick={openCreate}
          className="flex items-center gap-1.5 px-3.5 py-[7px] rounded-md text-[13px] font-medium bg-primary text-white border border-primary hover:bg-[#3451d1] transition-colors cursor-pointer">
          + Tạo mới
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-[3px] border-gray-200 border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr>
                  {["STT","Mã chức vụ","Tên chức vụ","Mô tả","Trạng thái","Hành động"].map((h) => (
                    <th key={h} className="bg-[#f8f9fb] px-3.5 py-[11px] text-left text-[13px] font-semibold text-gray-900 border-b border-gray-200 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center text-gray-400 py-14 text-sm">Không có dữ liệu</td></tr>
                ) : filtered.map((p, i) => {
                  const sel = selectedId === p._id;
                  return (
                    <tr key={p._id} onClick={() => setSelectedId(sel ? null : p._id)}
                      className={`border-b border-gray-100 last:border-0 cursor-pointer transition-colors duration-100 ${sel ? "bg-primary-light" : "hover:bg-blue-50/30"}`}>
                      <td className="px-3.5 py-3 text-gray-400 w-12">{i + 1}</td>
                      <td className="px-3.5 py-3">
                        <span className="inline-block bg-primary-light text-primary border border-[#c7d2fe] rounded px-2 py-0.5 text-[12px] font-mono font-semibold">{p.code}</span>
                      </td>
                      <td className="px-3.5 py-3 font-semibold text-[13px] text-gray-900">{p.name}</td>
                      <td className="px-3.5 py-3 text-gray-500 text-[13px] max-w-[260px]">{p.des || "—"}</td>
                      <td className="px-3.5 py-3">
                        <span className={`inline-block px-3 py-1 rounded text-[12px] font-semibold text-white whitespace-nowrap ${p.isActive ? "bg-green-500" : "bg-red-400"}`}>
                          {p.isActive ? "Đang công tác" : "Ngừng"}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          {/* Sửa */}
                          <button onClick={(e) => openEdit(p, e)}
                            className="flex items-center gap-1 text-[12px] text-gray-400 hover:text-primary transition-colors cursor-pointer border border-gray-200 bg-white hover:bg-primary-light hover:border-primary px-2 py-1 rounded whitespace-nowrap">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                            Sửa
                          </button>
                          {/* Xóa */}
                          <button onClick={(e) => handleDelete(p, e)}
                            disabled={deleting === p._id}
                            className="flex items-center gap-1 text-[12px] text-gray-400 hover:text-red-500 transition-colors cursor-pointer border border-gray-200 bg-white hover:bg-red-50 hover:border-red-300 px-2 py-1 rounded whitespace-nowrap disabled:opacity-50">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                              <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                            </svg>
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center px-4 py-3 border-t border-gray-200">
          <span className="text-[13px] text-gray-500">Tổng: <strong className="text-gray-900">{positions.length}</strong></span>
        </div>
      </div>

      {/* Modal Tạo / Sửa */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[200] p-6 backdrop-blur-[2px]"
          onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl w-full max-w-[460px] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}>

            <div className="flex items-center justify-between px-6 py-[18px] border-b border-gray-200">
              <h2 className="text-[16px] font-bold text-gray-900">
                {editTarget ? "Chỉnh sửa vị trí công tác" : "Thêm vị trí công tác"}
              </h2>
              <button onClick={() => setShowModal(false)}
                className="w-[30px] h-[30px] border-none bg-gray-100 rounded-md text-[13px] text-gray-500 hover:bg-red-100 hover:text-red-500 transition-colors cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-5">
              {error && (
                <div className="mb-3.5 px-3.5 py-2.5 rounded-md bg-red-50 border border-red-200 text-red-600 text-[13px] flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="flex-shrink-0">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-1.5 mb-3">
                <label className="text-[13px] font-medium text-gray-900">Tên chức vụ <span className="text-red-500">*</span></label>
                <input type="text" placeholder="VD: Giáo viên bộ môn" required value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
              </div>
              <div className="flex flex-col gap-1.5 mb-3">
                <label className="text-[13px] font-medium text-gray-900">Mã chức vụ <span className="text-red-500">*</span></label>
                <input type="text" placeholder="VD: GVBM" required value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className={inputCls} />
              </div>
              <div className="flex flex-col gap-1.5 mb-3">
                <label className="text-[13px] font-medium text-gray-900">Mô tả</label>
                <textarea placeholder="Nhập mô tả..." rows={3} value={form.des}
                  onChange={(e) => setForm({ ...form, des: e.target.value })}
                  className={`${inputCls} resize-y`} />
              </div>
              <div className="flex flex-col gap-1.5 mb-5">
                <label className="text-[13px] font-medium text-gray-900">Trạng thái</label>
                <select value={form.isActive ? "true" : "false"}
                  onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}
                  className={inputCls}>
                  <option value="true">Đang công tác</option>
                  <option value="false">Ngừng</option>
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-gray-200">
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-md text-[13px] font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors">Hủy</button>
                <button type="submit" disabled={submitting}
                  className="px-4 py-2 rounded-md text-[13px] font-medium bg-primary text-white hover:bg-[#3451d1] disabled:opacity-60 cursor-pointer transition-colors">
                  {submitting ? "Đang lưu..." : (editTarget ? "Cập nhật" : "Tạo chức vụ")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Xác nhận xóa */}
      {confirmDel && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[210] p-6 backdrop-blur-[2px]"
          onClick={() => setConfirmDel(null)}>
          <div className="bg-white rounded-xl w-full max-w-[380px] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}>
            <div className="px-6 pt-6 pb-4 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-3">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                  <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                </svg>
              </div>
              <h3 className="text-[15px] font-bold text-gray-900 mb-1">Xác nhận xóa</h3>
              <p className="text-[13px] text-gray-500">
                Bạn có chắc muốn xóa chức vụ <strong className="text-gray-900">"{confirmDel.name}"</strong>?
                <br />Hành động này không thể hoàn tác.
              </p>
            </div>
            <div className="flex gap-2.5 px-6 pb-5">
              <button onClick={() => setConfirmDel(null)}
                className="flex-1 px-4 py-2 rounded-md text-[13px] font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors">
                Hủy
              </button>
              <button onClick={confirmDelete} disabled={!!deleting}
                className="flex-1 px-4 py-2 rounded-md text-[13px] font-medium bg-red-500 text-white hover:bg-red-600 disabled:opacity-60 cursor-pointer transition-colors">
                {deleting ? "Đang xóa..." : "Xóa"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

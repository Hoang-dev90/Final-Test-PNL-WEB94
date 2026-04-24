import { useState, useEffect, useCallback, useRef } from "react";
import Pagination from "../components/Pagination";
import Toast from "../components/Toast";
import { getTeachers, createTeacher, updateTeacher, deleteTeacher } from "../services/teacherService";
import { getTeacherPositions } from "../services/positionService";

const DEGREE_MAP = { Bachelor: "Cử nhân", Master: "Thạc sĩ", Doctorate: "Tiến sĩ", Associate: "Cao đẳng" };
const DEGREE_TYPES = ["Bachelor", "Master", "Doctorate", "Associate"];

const defaultForm = {
  name: "", email: "", phoneNumber: "", address: "", dob: "", identity: "",
  teacherPositionsId: [], degrees: [], isActive: true,
};

const inputCls = "w-full px-3 py-2 border border-gray-200 rounded-md text-[13px] text-gray-900 bg-white transition-all focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10";
const labelCls = "block text-[13px] font-medium text-gray-700 mb-1";

function SectionTitle({ children }) {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-gray-200" />
      <span className="text-[13px] font-semibold text-gray-500 whitespace-nowrap">{children}</span>
      <div className="flex-1 h-px bg-gray-200" />
    </div>
  );
}

const toDateInput = (val) => {
  if (!val) return "";
  const d = new Date(val);
  if (isNaN(d)) return "";
  return d.toISOString().split("T")[0];
};

export default function TeachersPage() {
  const [teachers,      setTeachers]    = useState([]);
  const [pagination,    setPagination]  = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [positions,     setPositions]   = useState([]);
  const [showModal,     setShowModal]   = useState(false);
  const [editTarget,    setEditTarget]  = useState(null);
  const [form,          setForm]        = useState(defaultForm);
  const [loading,       setLoading]     = useState(false);
  const [submitting,    setSubmitting]  = useState(false);
  const [error,         setError]       = useState("");
  const [selectedId,    setSelectedId]  = useState(null);
  const [search,        setSearch]      = useState("");
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [posDropOpen,   setPosDropOpen] = useState(false);
  const [toast,         setToast]       = useState(null);
  const [confirmDel,    setConfirmDel]  = useState(null);
  const [deleting,      setDeleting]    = useState(null);
  const posDropRef = useRef(null);

  const showToast = (message, type = "success") => setToast({ message, type });
  const closeToast = useCallback(() => setToast(null), []);

  const fetchTeachers = useCallback(async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const res = await getTeachers(page, limit);
      setTeachers(res.data.data);
      setPagination(res.data.pagination);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    (async () => { await fetchTeachers(1, 10); })();
    getTeacherPositions().then((r) => setPositions(r.data.data)).catch(() => {});
  }, [fetchTeachers]);

  const handlePageChange     = (p)   => fetchTeachers(p, pagination.limit);
  const handlePageSizeChange = (lim) => { setPagination((x) => ({ ...x, limit: lim, page: 1 })); fetchTeachers(1, lim); };

  useEffect(() => {
    const handler = (e) => { if (posDropRef.current && !posDropRef.current.contains(e.target)) setPosDropOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const openCreate = () => {
    setEditTarget(null); setForm(defaultForm); setError(""); setAvatarPreview(null); setShowModal(true);
  };

  const openEdit = (t, e) => {
    e.stopPropagation();
    const u = t.userId || {};
    setEditTarget(t);
    setForm({
      name: u.name || "", email: u.email || "", phoneNumber: u.phoneNumber || "",
      address: u.address || "", dob: toDateInput(u.dob), identity: u.identity || "",
      teacherPositionsId: (t.teacherPositionsId || []).map((p) => p._id || p),
      degrees: t.degrees || [],
      isActive: t.isActive ?? true,
    });
    setError(""); setAvatarPreview(null); setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitting(true); setError("");

    if (!editTarget) {
      const dup = teachers.find((t) => t.userId?.email?.toLowerCase() === form.email.trim().toLowerCase());
      if (dup) {
        const msg = `Email "${form.email}" đã được sử dụng`;
        setError(msg); showToast(msg, "error"); setSubmitting(false); return;
      }
    }

    try {
      if (editTarget) {
        await updateTeacher(editTarget._id, form);
        showToast("Cập nhật giáo viên thành công!");
      } else {
        await createTeacher(form);
        showToast("Tạo giáo viên thành công!");
      }
      setShowModal(false); setForm(defaultForm); setAvatarPreview(null);
      fetchTeachers(pagination.page, pagination.limit);
    } catch (err) {
      const msg = err.response?.data?.message || (editTarget ? "Cập nhật thất bại" : "Tạo giáo viên thất bại");
      setError(msg); showToast(msg, "error");
    } finally { setSubmitting(false); }
  };

  const handleDelete = (t, e) => { e.stopPropagation(); setConfirmDel(t); };

  const confirmDelete = async () => {
    if (!confirmDel) return;
    setDeleting(confirmDel._id);
    try {
      await deleteTeacher(confirmDel._id);
      setConfirmDel(null);
      if (selectedId === confirmDel._id) setSelectedId(null);
      await fetchTeachers(pagination.page, pagination.limit);
      showToast("Xóa giáo viên thành công!");
    } catch (err) {
      showToast(err.response?.data?.message || "Xóa thất bại", "error");
      setConfirmDel(null);
    } finally { setDeleting(null); }
  };

  const togglePos = (id) => setForm((f) => ({
    ...f, teacherPositionsId: f.teacherPositionsId.includes(id)
      ? f.teacherPositionsId.filter((x) => x !== id)
      : [...f.teacherPositionsId, id],
  }));

  const addDegree    = () => setForm((f) => ({ ...f, degrees: [...f.degrees, { type: "Bachelor", school: "", major: "", year: new Date().getFullYear(), isGraduated: true }] }));
  const removeDegree = (i) => setForm((f) => ({ ...f, degrees: f.degrees.filter((_, idx) => idx !== i) }));
  const updateDegree = (i, field, val) => setForm((f) => ({ ...f, degrees: f.degrees.map((d, idx) => idx === i ? { ...d, [field]: val } : d) }));

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
  };

  const filtered = teachers.filter((t) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return t.userId?.name?.toLowerCase().includes(q) || t.userId?.email?.toLowerCase().includes(q) || t.code?.includes(q);
  });

  return (
    <div className="p-5">
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}

      <div className="text-[15px] font-semibold text-gray-900 mb-4 pb-3 border-b border-gray-200">Giáo viên</div>

      {/* Toolbar */}
      <div className="flex items-center justify-end gap-2.5 mb-3">
        <div className="flex items-center gap-2 border border-gray-200 rounded-md px-3 py-[7px] bg-white w-56 focus-within:border-primary transition-colors">
          <span className="text-gray-400 text-sm">🔍</span>
          <input className="border-none outline-none text-[13px] text-gray-900 bg-transparent w-full placeholder:text-gray-400"
            placeholder="Tìm kiếm thông tin" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button onClick={() => fetchTeachers(pagination.page, pagination.limit)}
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
                  {["Mã","Giáo viên","Trình độ (cao nhất)","Bộ môn","TT Công tác","Địa chỉ","Trạng thái","Hành động"].map((h) => (
                    <th key={h} className="bg-[#f8f9fb] px-3.5 py-[11px] text-left text-[13px] font-semibold text-gray-900 border-b border-gray-200 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="text-center text-gray-400 py-14 text-sm">Không có dữ liệu</td></tr>
                ) : filtered.map((t) => {
                  const u   = t.userId || {};
                  const deg = t.degrees?.[0];
                  const sel = selectedId === t._id;
                  const rowCls = sel ? "bg-primary-light" : "hover:bg-blue-50/30";
                  const txtCls = sel ? "text-primary"    : "text-gray-900";
                  const mutCls = sel ? "text-primary/70" : "text-gray-500";

                  return (
                    <tr key={t._id} onClick={() => setSelectedId(sel ? null : t._id)}
                      className={`border-b border-gray-100 last:border-0 cursor-pointer transition-colors duration-100 ${rowCls}`}>

                      <td className="px-3.5 py-2.5">
                        <span className={`font-mono font-semibold ${txtCls}`}>{t.code}</span>
                      </td>

                      <td className="px-3.5 py-2.5">
                        <div className="flex items-center gap-2.5 min-w-[190px]">
                          <img src="/teacher-avatar.jpg" alt="avatar"
                            className="w-[38px] h-[38px] rounded-full object-cover flex-shrink-0 border border-gray-200" />
                          <div className="flex flex-col gap-px">
                            <span className={`font-semibold text-[13px] ${txtCls}`}>{u.name || "—"}</span>
                            <span className={`text-[12px] ${mutCls}`}>{u.email || ""}</span>
                            <span className={`text-[12px] ${mutCls}`}>{u.phoneNumber || ""}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-3.5 py-2.5 min-w-[190px]">
                        {deg ? (
                          <div>
                            <div className={`text-[13px] ${txtCls}`}>Bậc: <strong>{DEGREE_MAP[deg.type] || deg.type}</strong></div>
                            <div className={`text-[12px] mt-0.5 ${mutCls}`}>Chuyên ngành: {deg.major}</div>
                          </div>
                        ) : <span className="text-gray-300 text-[12px]">N/A</span>}
                      </td>

                      <td className="px-3.5 py-2.5">
                        <span className="text-gray-300 text-[12px]">N/A</span>
                      </td>

                      <td className="px-3.5 py-2.5">
                        <span className={`text-[13px] ${mutCls}`}>
                          {t.teacherPositionsId?.length > 0 ? t.teacherPositionsId.map((p) => p.name).join(", ") : "—"}
                        </span>
                      </td>

                      <td className="px-3.5 py-2.5">
                        <span className={`text-[13px] ${mutCls}`}>{u.address || "—"}</span>
                      </td>

                      <td className="px-3.5 py-2.5">
                        <span className={`inline-block px-3 py-1 rounded text-[12px] font-semibold text-white whitespace-nowrap ${t.isActive ? "bg-green-500" : "bg-red-400"}`}>
                          {t.isActive ? "Đang công tác" : "Ngừng công tác"}
                        </span>
                      </td>

                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <button onClick={(e) => openEdit(t, e)}
                            className="flex items-center gap-1 text-[12px] text-gray-400 hover:text-primary transition-colors cursor-pointer border border-gray-200 bg-white hover:bg-primary-light hover:border-primary px-2 py-1 rounded whitespace-nowrap">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                            Sửa
                          </button>
                          <button onClick={(e) => handleDelete(t, e)} disabled={deleting === t._id}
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

        <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total}
          pageSize={pagination.limit} onPageChange={handlePageChange} onPageSizeChange={handlePageSizeChange} />
      </div>

      {/* Modal Tạo / Sửa */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[200] p-4 backdrop-blur-[2px]"
          onClick={() => { setShowModal(false); setAvatarPreview(null); }}>
          <div className="bg-white rounded-xl w-full max-w-[900px] max-h-[92vh] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}>

            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 flex-shrink-0">
              <h2 className="text-[15px] font-bold text-gray-900">
                {editTarget ? "Chỉnh sửa thông tin giáo viên" : "Tạo thông tin giáo viên"}
              </h2>
              <button onClick={() => { setShowModal(false); setAvatarPreview(null); }}
                className="w-[28px] h-[28px] border-none bg-gray-100 rounded-md text-[13px] text-gray-500 hover:bg-red-100 hover:text-red-500 transition-colors cursor-pointer">✕</button>
            </div>

            <div className="flex flex-1 overflow-hidden">
              {/* Left: Avatar */}
              <div className="w-[210px] min-w-[210px] border-r border-gray-200 flex flex-col items-center p-5 gap-4 bg-gray-50/50">
                <div className="w-[150px] h-[150px] rounded-xl border-2 border-gray-200 overflow-hidden bg-white flex items-center justify-center shadow-sm flex-shrink-0">
                  {avatarPreview
                    ? <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
                    : <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                      </svg>}
                </div>
                <label className="w-full border border-dashed border-gray-300 rounded-lg px-3 py-4 flex flex-col items-center gap-1 cursor-pointer hover:border-primary hover:bg-primary-light/40 transition-colors">
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.8">
                    <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
                    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
                  </svg>
                  <span className="text-[12px] text-gray-400 font-medium">Upload file</span>
                  <span className="text-[12px] text-primary font-semibold">Chọn ảnh</span>
                </label>
              </div>

              {/* Right: Form */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col">
                <div className="px-6 py-4 flex-1">
                  {error && (
                    <div className="mb-3 px-3.5 py-2.5 rounded-md bg-red-50 border border-red-200 text-red-600 text-[13px] flex items-center gap-2">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="flex-shrink-0">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                      </svg>
                      {error}
                    </div>
                  )}

                  <SectionTitle>Thông tin cá nhân</SectionTitle>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 mb-2">
                    <div>
                      <label className={labelCls}>Họ và Tên <span className="text-red-500">*</span></label>
                      <input type="text" placeholder="Nhập họ và tên" required value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Ngày sinh</label>
                      <input type="date" value={form.dob}
                        onChange={(e) => setForm({ ...form, dob: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Số điện thoại</label>
                      <input type="text" placeholder="Nhập số điện thoại" value={form.phoneNumber}
                        onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Email <span className="text-red-500">*</span></label>
                      <input type="email" placeholder="email@school.edu.vn" required value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Số CCCD</label>
                      <input type="text" placeholder="Nhập số CCCD" value={form.identity}
                        onChange={(e) => setForm({ ...form, identity: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Địa chỉ</label>
                      <input type="text" placeholder="Nhập địa chỉ" value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} />
                    </div>
                  </div>

                  <SectionTitle>Thông tin công tác</SectionTitle>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 mb-2">
                    <div>
                      <label className={labelCls}>Vị trí công tác</label>
                      <div className="relative" ref={posDropRef}>
                        <div className="w-full px-3 py-2 border border-gray-200 rounded-md flex items-center justify-between cursor-pointer bg-white hover:border-primary transition-colors"
                          onClick={() => setPosDropOpen((v) => !v)}>
                          <span className={`text-[13px] truncate ${form.teacherPositionsId.length === 0 ? "text-gray-400" : "text-gray-900"}`}>
                            {form.teacherPositionsId.length === 0
                              ? "Chọn các vị trí công tác"
                              : positions.filter((p) => form.teacherPositionsId.includes(p._id)).map((p) => p.name).join(", ")}
                          </span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                            className={`text-gray-400 flex-shrink-0 transition-transform ${posDropOpen ? "rotate-180" : ""}`}>
                            <polyline points="6 9 12 15 18 9"/>
                          </svg>
                        </div>
                        {posDropOpen && (
                          <div className="absolute top-full left-0 right-0 z-50 bg-white border border-gray-200 rounded-md shadow-lg mt-1 max-h-[140px] overflow-y-auto">
                            {positions.length === 0
                              ? <div className="px-3 py-3 text-[13px] text-gray-400 text-center">Không có dữ liệu</div>
                              : positions.map((p) => (
                                <label key={p._id} className="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 cursor-pointer text-[13px] text-gray-800">
                                  <input type="checkbox" className="w-3.5 h-3.5 accent-primary cursor-pointer"
                                    checked={form.teacherPositionsId.includes(p._id)} onChange={() => togglePos(p._id)} />
                                  {p.name}
                                  <em className="text-gray-400 not-italic text-[12px]">({p.code})</em>
                                </label>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Trạng thái</label>
                      <select value={form.isActive ? "true" : "false"}
                        onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}
                        className={inputCls}>
                        <option value="true">Đang công tác</option>
                        <option value="false">Ngừng công tác</option>
                      </select>
                    </div>
                  </div>

                  <SectionTitle>Học vị</SectionTitle>
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2 bg-[#f0f2ff] border-b border-gray-200">
                      <span className="text-[12px] font-semibold text-gray-600">Danh sách học vị</span>
                      <button type="button" onClick={addDegree}
                        className="text-[12px] text-primary font-semibold hover:underline cursor-pointer border-none bg-transparent px-1">Thêm</button>
                    </div>
                    {form.degrees.length === 0 ? (
                      <div className="flex flex-col items-center py-8 text-gray-300">
                        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                          <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                        </svg>
                        <span className="text-[13px] mt-2 text-gray-400">Trống</span>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-[12px]">
                          <thead>
                            <tr className="bg-[#f8f9fb]">
                              {["Bậc","Trường","Chuyên ngành","Trạng thái","Tốt nghiệp",""].map((h) => (
                                <th key={h} className="px-3 py-2 text-left font-semibold text-gray-700 border-b border-gray-200 whitespace-nowrap">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {form.degrees.map((d, i) => (
                              <tr key={i} className="border-b border-gray-100 last:border-0">
                                <td className="px-2 py-1.5">
                                  <select value={d.type} onChange={(e) => updateDegree(i, "type", e.target.value)}
                                    className="border border-gray-200 rounded px-2 py-1 text-[12px] text-gray-900 bg-white focus:outline-none focus:border-primary">
                                    {DEGREE_TYPES.map((dt) => <option key={dt} value={dt}>{DEGREE_MAP[dt]}</option>)}
                                  </select>
                                </td>
                                <td className="px-2 py-1.5">
                                  <input value={d.school} placeholder="Tên trường" onChange={(e) => updateDegree(i, "school", e.target.value)}
                                    className="border border-gray-200 rounded px-2 py-1 text-[12px] text-gray-900 bg-white w-full focus:outline-none focus:border-primary" />
                                </td>
                                <td className="px-2 py-1.5">
                                  <input value={d.major} placeholder="Chuyên ngành" onChange={(e) => updateDegree(i, "major", e.target.value)}
                                    className="border border-gray-200 rounded px-2 py-1 text-[12px] text-gray-900 bg-white w-full focus:outline-none focus:border-primary" />
                                </td>
                                <td className="px-2 py-1.5">
                                  <select value={d.isGraduated ? "true" : "false"} onChange={(e) => updateDegree(i, "isGraduated", e.target.value === "true")}
                                    className="border border-gray-200 rounded px-2 py-1 text-[12px] text-gray-900 bg-white focus:outline-none focus:border-primary">
                                    <option value="true">Đã TN</option>
                                    <option value="false">Đang học</option>
                                  </select>
                                </td>
                                <td className="px-2 py-1.5">
                                  <input type="number" value={d.year} min="1970" max="2030"
                                    onChange={(e) => updateDegree(i, "year", parseInt(e.target.value))}
                                    className="border border-gray-200 rounded px-2 py-1 text-[12px] text-gray-900 bg-white w-20 focus:outline-none focus:border-primary" />
                                </td>
                                <td className="px-2 py-1.5">
                                  <button type="button" onClick={() => removeDegree(i)}
                                    className="text-gray-300 hover:text-red-500 transition-colors cursor-pointer border-none bg-transparent">✕</button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end px-6 py-4 border-t border-gray-200 flex-shrink-0">
                  <button type="submit" disabled={submitting}
                    className="flex items-center gap-2 px-5 py-2 rounded-md text-[13px] font-semibold bg-primary text-white hover:bg-[#3451d1] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition-colors">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                      <polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
                    </svg>
                    {submitting ? "Đang lưu..." : "Lưu"}
                  </button>
                </div>
              </form>
            </div>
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
                Bạn có chắc muốn xóa giáo viên <strong className="text-gray-900">"{confirmDel.userId?.name}"</strong>?
                <br />Hành động này không thể hoàn tác.
              </p>
            </div>
            <div className="flex gap-2.5 px-6 pb-5">
              <button onClick={() => setConfirmDel(null)}
                className="flex-1 px-4 py-2 rounded-md text-[13px] font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors">Hủy</button>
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

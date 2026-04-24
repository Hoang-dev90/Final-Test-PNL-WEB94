const Teacher = require("../models/Teacher");
const User = require("../models/User");

const generateUniqueCode = async () => {
  let code;
  let exists = true;
  while (exists) {
    code = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    exists = await Teacher.findOne({ code });
  }
  return code;
};

const getTeachers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Teacher.countDocuments();
    const teachers = await Teacher.find()
      .populate("userId", "name email phoneNumber address dob identity role")
      .populate("teacherPositionsId", "name code des isActive")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      data: teachers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createTeacher = async (req, res) => {
  try {
    const { name, email, phoneNumber, address, dob, identity, teacherPositionsId, degrees } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Họ tên và email là bắt buộc" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: `Email "${email}" đã được sử dụng` });
    }

    const user = await User.create({ name, email, phoneNumber, address, dob, identity, role: "TEACHER" });
    const code = await generateUniqueCode();

    const teacher = await Teacher.create({
      code,
      userId: user._id,
      teacherPositionsId: teacherPositionsId || [],
      degrees: degrees || [],
      startDate: new Date(),
      isActive: true,
      isDeleted: false,
    });

    const populated = await Teacher.findById(teacher._id)
      .populate("userId", "name email phoneNumber address dob identity role")
      .populate("teacherPositionsId", "name code des isActive");

    res.status(201).json({ data: populated, message: "Tạo giáo viên thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTeacher = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phoneNumber, address, dob, identity, teacherPositionsId, degrees, isActive } = req.body;

    const teacher = await Teacher.findById(id).populate("userId");
    if (!teacher) return res.status(404).json({ message: "Không tìm thấy giáo viên" });

    if (email && email !== teacher.userId.email) {
      const dup = await User.findOne({ email, _id: { $ne: teacher.userId._id } });
      if (dup) return res.status(400).json({ message: `Email "${email}" đã được sử dụng` });
    }

    await User.findByIdAndUpdate(teacher.userId._id, { name, email, phoneNumber, address, dob, identity });
    await Teacher.findByIdAndUpdate(id, { teacherPositionsId, degrees, isActive });

    const populated = await Teacher.findById(id)
      .populate("userId", "name email phoneNumber address dob identity role")
      .populate("teacherPositionsId", "name code des isActive");

    res.json({ data: populated, message: "Cập nhật giáo viên thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTeacher = async (req, res) => {
  try {
    const { id } = req.params;
    const teacher = await Teacher.findById(id);
    if (!teacher) return res.status(404).json({ message: "Không tìm thấy giáo viên" });

    await User.findByIdAndDelete(teacher.userId);
    await Teacher.findByIdAndDelete(id);

    res.json({ message: "Xóa giáo viên thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTeachers, createTeacher, updateTeacher, deleteTeacher };

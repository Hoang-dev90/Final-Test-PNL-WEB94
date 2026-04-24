const TeacherPosition = require("../models/TeacherPosition");

const getTeacherPositions = async (req, res) => {
  try {
    const positions = await TeacherPosition.find().sort({ createdAt: -1 });
    res.json({ data: positions, total: positions.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createTeacherPosition = async (req, res) => {
  try {
    const { name, code, des } = req.body;
    if (!name || !code) {
      return res.status(400).json({ message: "Tên và mã chức vụ là bắt buộc" });
    }
    const existingName = await TeacherPosition.findOne({ name });
    if (existingName) {
      return res.status(400).json({ message: `Tên chức vụ "${name}" đã tồn tại` });
    }
    const existing = await TeacherPosition.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(400).json({ message: `Mã chức vụ "${code}" đã tồn tại` });
    }
    const position = await TeacherPosition.create({
      name,
      code: code.toUpperCase(),
      des,
      isActive: true,
      isDeleted: false,
    });
    res.status(201).json({ data: position, message: "Tạo chức vụ thành công" });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Mã chức vụ đã tồn tại" });
    }
    res.status(500).json({ message: error.message });
  }
};

const updateTeacherPosition = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, des, isActive } = req.body;

    const position = await TeacherPosition.findById(id);
    if (!position) return res.status(404).json({ message: "Không tìm thấy chức vụ" });

    if (name && name !== position.name) {
      const dupName = await TeacherPosition.findOne({ name, _id: { $ne: id } });
      if (dupName) return res.status(400).json({ message: `Tên chức vụ "${name}" đã tồn tại` });
    }
    if (code && code.toUpperCase() !== position.code) {
      const dupCode = await TeacherPosition.findOne({ code: code.toUpperCase(), _id: { $ne: id } });
      if (dupCode) return res.status(400).json({ message: `Mã chức vụ "${code}" đã tồn tại` });
    }

    const updated = await TeacherPosition.findByIdAndUpdate(
      id,
      { name, code: code?.toUpperCase(), des, isActive },
      { new: true, runValidators: true }
    );
    res.json({ data: updated, message: "Cập nhật chức vụ thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTeacherPosition = async (req, res) => {
  try {
    const { id } = req.params;
    const position = await TeacherPosition.findById(id);
    if (!position) return res.status(404).json({ message: "Không tìm thấy chức vụ" });

    await TeacherPosition.findByIdAndDelete(id);
    res.json({ message: "Xóa chức vụ thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTeacherPositions, createTeacherPosition, updateTeacherPosition, deleteTeacherPosition };

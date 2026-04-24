const mongoose = require("mongoose");

const degreeSchema = new mongoose.Schema({
  type: { type: String },
  school: { type: String },
  major: { type: String },
  year: { type: Number },
  isGraduated: { type: Boolean, default: true },
});

const teacherSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    teacherPositionsId: [{ type: mongoose.Schema.Types.ObjectId, ref: "TeacherPosition" }],
    degrees: [degreeSchema],
    startDate: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Teacher", teacherSchema, "teachers");

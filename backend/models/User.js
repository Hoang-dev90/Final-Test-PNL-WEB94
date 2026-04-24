const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String },
    phoneNumber: { type: String },
    address: { type: String },
    dob: { type: Date },
    identity: { type: String },
    role: { type: String, enum: ["ADMIN", "TEACHER", "STUDENT"], default: "TEACHER" },
    isDeleted: { type: Boolean, default: false },
    accountId: { type: mongoose.Schema.Types.ObjectId },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema, "users");

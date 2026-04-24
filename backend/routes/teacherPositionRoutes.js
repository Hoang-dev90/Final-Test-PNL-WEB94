const express = require("express");
const router = express.Router();
const { getTeacherPositions, createTeacherPosition, updateTeacherPosition, deleteTeacherPosition } = require("../controllers/teacherPositionController");

router.get("/", getTeacherPositions);
router.post("/", createTeacherPosition);
router.put("/:id", updateTeacherPosition);
router.delete("/:id", deleteTeacherPosition);

module.exports = router;

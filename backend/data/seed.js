const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../.env") });

const teacherPositionsData = require("./school.teacherpositions.json");
const teachersData = require("./school.teachers.json");
const usersData = require("./school.users.json");

const convertDoc = (doc) => {
  const result = { ...doc };
  for (const key in result) {
    const val = result[key];
    if (val && typeof val === "object") {
      if (val.$oid) {
        result[key] = new mongoose.Types.ObjectId(val.$oid);
      } else if (val.$date) {
        result[key] = new Date(val.$date);
      } else if (Array.isArray(val)) {
        result[key] = val.map((item) =>
          item && item.$oid
            ? new mongoose.Types.ObjectId(item.$oid)
            : typeof item === "object"
            ? convertDoc(item)
            : item
        );
      } else {
        result[key] = convertDoc(val);
      }
    }
  }
  return result;
};

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB...");

    const db = mongoose.connection.db;

    // Xóa dữ liệu cũ
    await db.collection("teacherpositions").deleteMany({});
    await db.collection("teachers").deleteMany({});
    await db.collection("users").deleteMany({});
    console.log("Cleared old data.");

    // Insert dữ liệu mới
    const positions = teacherPositionsData.map(convertDoc);
    const teachers = teachersData.map(convertDoc);
    const users = usersData.map(convertDoc);

    await db.collection("teacherpositions").insertMany(positions);
    console.log(`Inserted ${positions.length} teacherpositions`);

    await db.collection("users").insertMany(users);
    console.log(`Inserted ${users.length} users`);

    await db.collection("teachers").insertMany(teachers);
    console.log(`Inserted ${teachers.length} teachers`);

    console.log("\nSeed completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
};

seedDB();

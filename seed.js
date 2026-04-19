import "dotenv/config";
import mongoose from "mongoose";
import db from "./Kambaz/Database/index.js";
import UserModel from "./Kambaz/Users/model.js";
import CourseModel from "./Kambaz/Courses/model.js";
import AssignmentModel from "./Kambaz/Assignments/model.js";
import EnrollmentModel from "./Kambaz/Enrollments/model.js";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";

async function seed() {
  await mongoose.connect(CONNECTION_STRING);
  console.log("Connected to MongoDB");

  await UserModel.deleteMany({});
  await UserModel.insertMany(db.users);
  console.log(`Seeded ${db.users.length} users`);

  // Embed modules into their courses
  const coursesWithModules = db.courses.map((course) => ({
    ...course,
    modules: db.modules.filter((m) => m.course === course._id),
  }));
  await CourseModel.deleteMany({});
  await CourseModel.insertMany(coursesWithModules);
  console.log(`Seeded ${db.courses.length} courses (with modules)`);

  await AssignmentModel.deleteMany({});
  await AssignmentModel.insertMany(db.assignments);
  console.log(`Seeded ${db.assignments.length} assignments`);

  await EnrollmentModel.deleteMany({});
  await EnrollmentModel.insertMany(db.enrollments);
  console.log(`Seeded ${db.enrollments.length} enrollments`);

  await mongoose.disconnect();
  console.log("Done. Disconnected.");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

import mongoose from "mongoose";
import schema from "./schema.js";
const model = mongoose.model("Attempt", schema);
export default model;

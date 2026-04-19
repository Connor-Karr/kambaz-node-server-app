import mongoose from "mongoose";

const attemptSchema = new mongoose.Schema(
  {
    _id: String,
    quiz: String,
    user: String,
    answers: {
      type: [
        {
          question: String,
          answer: mongoose.Schema.Types.Mixed,
          correct: { type: Boolean, default: false },
        },
      ],
      default: [],
    },
    score: { type: Number, default: 0 },
    attemptNumber: { type: Number, default: 1 },
    submittedAt: { type: String, default: "" },
  },
  { collection: "attempts" }
);

export default attemptSchema;

import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    _id: String,
    quiz: String,
    title: { type: String, default: "New Question" },
    questionType: {
      type: String,
      enum: ["Multiple Choice", "True False", "Fill in the Blank"],
      default: "Multiple Choice",
    },
    points: { type: Number, default: 10 },
    question: { type: String, default: "New Question" },
    // For Multiple Choice: array of { text, isCorrect } - supports multiple correct answers
    choices: {
      type: [
        {
          text: { type: String, default: "" },
          isCorrect: { type: Boolean, default: false },
        },
      ],
      default: [],
    },
    // For True/False
    trueFalseAnswer: { type: Boolean, default: true },
    // For Fill in the Blank: array of blanks, each with a label and possible answers
    blanks: {
      type: [
        {
          text: { type: String, default: "" },
          answers: { type: [String], default: [] },
        },
      ],
      default: [],
    },
  },
  { collection: "questions" }
);

export default questionSchema;

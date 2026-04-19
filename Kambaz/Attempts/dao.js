import model from "./model.js";
import { v4 as uuidv4 } from "uuid";

export default function AttemptsDao() {
  function findAttemptsForQuiz(quizId, userId) {
    return model.find({ quiz: quizId, user: userId });
  }

  function findLatestAttempt(quizId, userId) {
    return model
      .findOne({ quiz: quizId, user: userId })
      .sort({ attemptNumber: -1 });
  }

  function createAttempt(attempt) {
    const newAttempt = { ...attempt, _id: uuidv4() };
    return model.create(newAttempt);
  }

  function countAttempts(quizId, userId) {
    return model.countDocuments({ quiz: quizId, user: userId });
  }

  function deleteAttemptsForQuiz(quizId) {
    return model.deleteMany({ quiz: quizId });
  }

  return {
    findAttemptsForQuiz,
    findLatestAttempt,
    createAttempt,
    countAttempts,
    deleteAttemptsForQuiz,
  };
}

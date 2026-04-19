import model from "./model.js";
import { v4 as uuidv4 } from "uuid";

export default function QuestionsDao() {
  function findQuestionsForQuiz(quizId) {
    return model.find({ quiz: quizId });
  }

  function findQuestionById(questionId) {
    return model.findOne({ _id: questionId });
  }

  function createQuestion(question) {
    const newQuestion = { ...question, _id: uuidv4() };
    return model.create(newQuestion);
  }

  function deleteQuestion(questionId) {
    return model.deleteOne({ _id: questionId });
  }

  function deleteQuestionsForQuiz(quizId) {
    return model.deleteMany({ quiz: quizId });
  }

  function updateQuestion(questionId, questionUpdates) {
    return model.updateOne({ _id: questionId }, { $set: questionUpdates });
  }

  return {
    findQuestionsForQuiz,
    findQuestionById,
    createQuestion,
    deleteQuestion,
    deleteQuestionsForQuiz,
    updateQuestion,
  };
}

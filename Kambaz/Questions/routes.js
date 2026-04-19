import QuestionsDao from "./dao.js";
import QuizzesDao from "../Quizzes/dao.js";

export default function QuestionRoutes(app) {
  const dao = QuestionsDao();
  const quizzesDao = QuizzesDao();

  const findQuestionsForQuiz = async (req, res) => {
    const { quizId } = req.params;
    const questions = await dao.findQuestionsForQuiz(quizId);
    res.json(questions);
  };

  const createQuestionForQuiz = async (req, res) => {
    const { quizId } = req.params;
    const question = {
      ...req.body,
      quiz: quizId,
    };
    const newQuestion = await dao.createQuestion(question);
    // Update quiz points and numberOfQuestions
    const questions = await dao.findQuestionsForQuiz(quizId);
    const totalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);
    await quizzesDao.updateQuiz(quizId, {
      points: totalPoints,
      numberOfQuestions: questions.length,
    });
    res.send(newQuestion);
  };

  const deleteQuestion = async (req, res) => {
    const { quizId, questionId } = req.params;
    const status = await dao.deleteQuestion(questionId);
    // Update quiz points and numberOfQuestions
    const questions = await dao.findQuestionsForQuiz(quizId);
    const totalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);
    await quizzesDao.updateQuiz(quizId, {
      points: totalPoints,
      numberOfQuestions: questions.length,
    });
    res.json(status);
  };

  const updateQuestion = async (req, res) => {
    const { quizId, questionId } = req.params;
    const questionUpdates = req.body;
    const status = await dao.updateQuestion(questionId, questionUpdates);
    // Update quiz points
    const questions = await dao.findQuestionsForQuiz(quizId);
    const totalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);
    await quizzesDao.updateQuiz(quizId, {
      points: totalPoints,
      numberOfQuestions: questions.length,
    });
    res.json(status);
  };

  app.get("/api/quizzes/:quizId/questions", findQuestionsForQuiz);
  app.post("/api/quizzes/:quizId/questions", createQuestionForQuiz);
  app.delete("/api/quizzes/:quizId/questions/:questionId", deleteQuestion);
  app.put("/api/quizzes/:quizId/questions/:questionId", updateQuestion);
}

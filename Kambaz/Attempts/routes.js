import AttemptsDao from "./dao.js";
import QuestionsDao from "../Questions/dao.js";
import QuizzesDao from "../Quizzes/dao.js";

export default function AttemptRoutes(app) {
  const dao = AttemptsDao();
  const questionsDao = QuestionsDao();
  const quizzesDao = QuizzesDao();

  const findLatestAttempt = async (req, res) => {
    const { quizId } = req.params;
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const attempt = await dao.findLatestAttempt(quizId, currentUser._id);
    res.json(attempt);
  };

  const findAttemptsForQuiz = async (req, res) => {
    const { quizId } = req.params;
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const attempts = await dao.findAttemptsForQuiz(quizId, currentUser._id);
    res.json(attempts);
  };

  const submitAttempt = async (req, res) => {
    const { quizId } = req.params;
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }

    // Check attempt limit
    const quiz = await quizzesDao.findQuizById(quizId);
    if (!quiz) {
      res.status(404).json({ message: "Quiz not found" });
      return;
    }

    const attemptCount = await dao.countAttempts(quizId, currentUser._id);
    if (quiz.multipleAttempts && attemptCount >= quiz.howManyAttempts) {
      res.status(403).json({ message: "Maximum attempts reached" });
      return;
    }
    if (!quiz.multipleAttempts && attemptCount >= 1) {
      res.status(403).json({ message: "Maximum attempts reached" });
      return;
    }

    // Grade the attempt
    const questions = await questionsDao.findQuestionsForQuiz(quizId);
    const submittedAnswers = req.body.answers || [];
    let score = 0;
    const gradedAnswers = submittedAnswers.map((sa) => {
      const question = questions.find((q) => q._id === sa.question);
      if (!question) return { ...sa, correct: false };

      let isCorrect = false;
      if (question.questionType === "Multiple Choice") {
        // Multiple correct answers: user answer is an array of selected texts
        const correctTexts = question.choices
          .filter((c) => c.isCorrect)
          .map((c) => c.text)
          .sort();
        const userSelected = Array.isArray(sa.answer)
          ? [...sa.answer].sort()
          : [sa.answer].filter(Boolean).sort();
        isCorrect =
          correctTexts.length === userSelected.length &&
          correctTexts.every((t, i) => t === userSelected[i]);
      } else if (question.questionType === "True False") {
        isCorrect = sa.answer === question.trueFalseAnswer;
      } else if (question.questionType === "Fill in the Blank") {
        // Multiple blanks: user answer is an object { blankIndex: answerText }
        const userAnswers = sa.answer || {};
        const blanks = question.blanks || [];
        if (blanks.length === 0) {
          isCorrect = true;
        } else {
          isCorrect = blanks.every((blank, index) => {
            const userAns = (userAnswers[index] || "").toString().trim().toLowerCase();
            if (!userAns) return false;
            return (blank.answers || []).some(
              (a) => a.trim().toLowerCase() === userAns
            );
          });
        }
      }

      if (isCorrect) {
        score += question.points || 0;
      }

      return { ...sa, correct: isCorrect };
    });

    const attempt = {
      quiz: quizId,
      user: currentUser._id,
      answers: gradedAnswers,
      score,
      attemptNumber: attemptCount + 1,
      submittedAt: new Date().toISOString(),
    };

    const newAttempt = await dao.createAttempt(attempt);
    res.json(newAttempt);
  };

  app.get("/api/quizzes/:quizId/attempts", findAttemptsForQuiz);
  app.get("/api/quizzes/:quizId/attempts/latest", findLatestAttempt);
  app.post("/api/quizzes/:quizId/attempts", submitAttempt);
}

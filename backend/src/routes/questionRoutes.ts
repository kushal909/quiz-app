// routes/questionRoutes.ts

import express from "express";
import {
  createQuestion,
  getUserQuestions,
  allocateQuestion,getQuestions,getQuiz,allocateQuiz,answerQuiz,updateQuizFlag
} from "../controllers/questionController";
import { protect } from "../middleware/authMiddleware";
import { protectAdmin } from "../middleware/protectAdmin";
const router = express.Router();
router.post("/allocate",protect,allocateQuestion)
router.post("/", protect, createQuestion);
router.get("/", protect, getUserQuestions);
router.get("/quizes",protect,getQuestions)
router.get("/quizes/:id",protect,getQuiz)
router.get("/quizes/:id/:userId",protect,allocateQuiz)
router.put("/quizes/:id",protect,answerQuiz)
router.put("/quizes/flag/:id",protect,updateQuizFlag)
export default router;
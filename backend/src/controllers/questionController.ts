// controllers/questionController.ts
import { Request, Response } from "express";
import Question from "../models/Question";
import AllotedQuestions from "../models/AllotedQuestions";
import redis from "../config/redis.ts";
export const createQuestion = async (req: any, res: Response) => {
  try {
    const { questions, topic } = req.body;
    // ✅ 1. Check user
    console.log("req.body",req.body,req.user)
    if (!req.user || !req.user.id) {
      return res.status(401).json({ msg: "User not authenticated" });
    }
    // ✅ 2. Validate required fields
    if (!topic || !questions || !Array.isArray(questions)) {
      return res.status(400).json({ msg: "Invalid data" });
    }
    // ✅ 3. Format questions (important)
    const formattedQuestions = questions.map((q: any) => ({
      question: q.question,
      options: q.options.map((opt: any) =>
        typeof opt === "string" ? { text: opt } : opt
      ),
      correctAnswer: q.correctAnswer || q.answer, // support both
    }));
    // ✅ 4. Save to DB
    const newQuestion = await Question.create({
      topic,
      userId: req.user.id,
      questions: formattedQuestions,
    });
    // ✅ 5. Response
    res.status(201).json(newQuestion);
  } catch (err: any) {
    console.error("ERROR 👉", err); // 🔥 must for debugging
    res.status(500).json({
      msg: "Error creating question",
      error: err.message,
    });
  }
};

export const allocateQuestion = async (req: any, res: Response) => {
  try {
    const { questions } = req.body;

    const newQuestion = await AllotedQuestions.create({
      userId: req.user.id,
      questions
    });
    res.json(newQuestion);
  } catch {
    res.status(500).json({ msg: "Error creating question" });
  }
};
export const getUserQuestions = async (req: any, res: Response) => {
  try {
    const data = await Question.find({ userId: req.user.id });
    res.json(data);
  } catch {
    res.status(500).json({ msg: "Error fetching questions" });
  }
};


export const getQuestions = async (req: any,res: Response) =>{

  try {
    const data  = await Question.find()
     console.log("questionData",data)
    res.json(data)
  } catch {

    res.status(500).json({msg: "Error fetching questions"})
  }


}

export const getQuiz = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    console.log("id",id)
    const data = await Question.findById({_id:id});
    if (!data) {
      return res.status(404).json({ msg: "Quiz not found" });
    }
    console.log("quizData",data)
    res.json(data);
  } catch (error) {
    res.status(500).json({ msg: "Error fetching quiz" });
  }
};
export const allocateQuiz = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
     const key = `quiz:${req.user.id}:${id}`;
      let  data = await redis.get(key);
      data =JSON.parse(data)
        //  console.log("data -allocate",data)
      let datacomming =false
      let sanitizequestions
      if(!data){

        // console.log("here",data)
           data = await Question.findById(id);
datacomming =true
// console.log("data-",data)
 sanitizequestions = data.map((q: any) => ({
      _id: q._id,
      question: q.question,
      options: q.options,
      answered:false,
      marked:false,
      youranswer:""
    }));
      }

      else {
        sanitizequestions =data
      }
    if (!data) {
      return res.status(404).json({ msg: "Quiz not found" });
    }
    if(datacomming ==true){
      await redis.set(key, JSON.stringify(sanitizequestions));
    }
    const obj = {
      userId: req.user.id,
      topic: data.topic,
      questions: sanitizequestions,
    };
    // console.log("obj",obj)
    res.json({
  data: obj.questions, // ✅ only first questions
});
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error allocating quiz" });
  }
};

export const answerQuiz = async (req: any, res: Response) => {
  console.log("inside answer quiz",req.body)
  try {
    const { id } = req.params; // quizId
    const { questionIndex, option,optid,questionId} = req.body;
    const userId = req.user.id;
    const key = `quiz:${userId}:${id}`;
    // 1️⃣ Get from Redis
    let data = await redis.get(key);
    // console.log("answer-data",data)
    if (!data) {
      return res.status(404).json({ msg: "Quiz session not found" });
    }
    const quiz = JSON.parse(data);
    // console.log("quiz",quiz)
interface Option {
  text: string;
}

interface Question {
  _id: string;
  options: Option[];
  youranswer: string;
  answered: boolean;
}
 let question = quiz.find(
  (q: Question) => q._id == questionId
);
    if (!question) {
      return res.status(404).json({ msg: "Question not found" });
    }
    // 4️⃣ Update
    question.youranswer = option;
    question.answered = true;
    await redis.set(key, JSON.stringify(quiz), "EX", 1800);
    data = await redis.get(key);
  data = JSON.parse(data);

res.json({
  msg: "Answer saved in Redis",
  data: data
});
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error updating answer" });
  }
};


export const updateQuizFlag = async (req: any, res: Response) => {
  console.log("inside answer quiz",req.body)
  try {
    const { id } = req.params; // quizId
  const {currentIndex,optid} = req.body
   const userId = req.user.id;
    const key = `quiz:${userId}:${id}`;
    // console.log("key",key)
    let data = await redis.get(key);
    // console.log("data",data)
    if (!data) {
      return res.status(404).json({ msg: "Quiz session not found" });
    }
    // 2️⃣ Parse
    const quiz = JSON.parse(data);
interface Option {
  text: string;
}

interface Question {
  _id: string;
  options: Option[];
  youranswer: string;
  answered: boolean;
}
 let question = quiz.find(
  (q: Question) => q._id == optid
);

 if (!question) {
      return res.status(404).json({ msg: "Question not found" });
    }
    if(question.marked ==true){
        question.marked =false
    } else  {
      question.marked =true
    }
    // console.log("question",question)
    await redis.set(key, JSON.stringify(quiz), "EX", 1800);
    data = await redis.get(key);
  data = JSON.parse(data);
  //  console.log("updated data",data)
res.json({
  msg: "Answer saved in Redis",
  data: data
});
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error updating answer" });
  }
};
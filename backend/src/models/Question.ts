// models/Question.ts
import mongoose, { Schema, Document } from "mongoose";
interface IOption {
  text: string;
}
interface IQuestion {
  question: string;
  options: IOption[];
  correctAnswer: string;
}
export interface IQuestionDoc extends Document {
  userId: mongoose.Types.ObjectId;
  topic:string;
  questions: IQuestion[];
}
const questionSchema = new Schema<IQuestionDoc>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  topic: {
    type: String,
    required: true   // ✅ ADD THIS
  },
  questions: [
    {
      question: { type: String, required: true },
      options: [
        {
          text: { type: String, required: true }
        }
      ],
      correctAnswer: { type: String, required: true }
    }
  ]
});

export default mongoose.model<IQuestionDoc>("Question", questionSchema);
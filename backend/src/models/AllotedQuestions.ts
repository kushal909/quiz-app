// models/Question.ts
import mongoose, { Schema, Document } from "mongoose";
interface IOption {
  text: string;
}
interface IQuestion {
  questionText: string;
  options: IOption[];
  correctAnswer: string;
  yourAnswer:string,
  answered:boolean,
  marked:boolean,
}
export interface IQuestionDoc extends Document {
  userId: mongoose.Types.ObjectId;
  topic:string;
  questions: IQuestion[];
}
const allotedQuestionSchema = new Schema<IQuestionDoc>({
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
      questionText: { type: String, required: true },
      options: [
        {
          text: { type: String, required: true }
        }
      ],
      yourAnswer: { type: String },
      correctAnswer: { type: String},
      answered: {type: Boolean},
      marked :{type:Boolean}
    }
  ]
});
export default mongoose.model<IQuestionDoc>("AllotedQuestion", allotedQuestionSchema);
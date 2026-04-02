import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import authRoutes from "./routes/authRoutes";
import questionRoutes from "./routes/questionRoutes";
const app: Application = express();
// Middleware
app.use(cors());
app.use(express.json());
app.use(helmet());
app.use(morgan("dev"));
// Routes
app.use("/api/auth", authRoutes);
app.use("/api/questions", questionRoutes);
// Health checks
app.get("/", (req: Request, res: Response) => {
  res.send("API Running...");
});
// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ msg: "Route not found" });
});
// Global error handler
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error(err.stack);
  res.status(500).json({ msg: "Something went wrong" });
});

export default app;
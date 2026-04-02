// middleware/authMiddleware.ts
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface AuthRequest extends Request {
  user?: any;
}

export const protectAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  let token = req.headers.authorization;

  if (token && token.startsWith("Bearer")) {
    try {
      const decoded: any = jwt.verify(
        token.split(" ")[1],
        process.env.JWT_SECRET as string
      );

      // ✅ Check admin access
      if (!decoded.isAdmin) {
        return res.status(403).json({ msg: "Admin access only" });
      }

      req.user = decoded;
      next();
      console.log("req",req)
    } catch {
      res.status(401).json({ msg: "Not authorized" });
    }
  } else {
    res.status(401).json({ msg: "No token" });
  }
};
import type { Request, Response, NextFunction, ErrorRequestHandler } from "express";
import { AppError, isPrismaError } from "../errors.js";

export function notFound(req: Request, res: Response, next: NextFunction) {
  res.status(404).json({ message: "Route not found" });
}

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ message: err.message, field: err.field });
    return;
  }
  if (isPrismaError(err, "P2025")) {
    res.status(404).json({ message: "Бичлэг олдсонгүй" });
    return;
  }
  if (isPrismaError(err, "P2002")) {
    const target = err.meta?.target;
    const field = Array.isArray(target) ? target.join(".") : undefined;
    res.status(409).json({ message: "Ийм утга бүртгэлтэй байна", field });
    return;
  }
  if (isPrismaError(err, "P2003")) {
    res.status(400).json({ message: "Холбоотой бичлэг олдсонгүй", field: "authorId" });
    return;
  }
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
};
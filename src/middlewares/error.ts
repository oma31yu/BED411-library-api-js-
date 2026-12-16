import type { Request, Response, NextFunction } from "express";

type HttpError = { status?: number; message?: string };

export function notFound(req: Request, res: Response, next: NextFunction) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(
  err: HttpError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  res.status(err.status || 500).json({ message: err.message });
}
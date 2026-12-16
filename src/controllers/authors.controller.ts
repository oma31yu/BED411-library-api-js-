import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import type { IdParams } from "../schemas/book.js";
import type { CreateAuthor } from "../schemas/author.js";

// GET /authors
export async function getAuthors(req: Request, res: Response) {
  try {
    const authors = await prisma.author.findMany();
    res.status(200).json(authors);
  } catch (error) {
    res.status(500).json({ message: "Зохиолчдыг авахад алдаа гарлаа" });
  }
}

// GET /authors/:id
export async function getAuthor(req: Request, res: Response) {
  try {
    const { id } = req.valid!.params as IdParams;
    const author = await prisma.author.findUnique({
      where: { id },
      include: { books: true },
    });
    if (!author) {
      res.status(404).json({ message: "Зохиолч олдсонгүй" });
      return;
    }
    res.status(200).json(author);
  } catch (error) {
    res.status(500).json({ message: "Зохиолч авахад алдаа гарлаа" });
  }
}

// POST /authors
export async function createAuthor(req: Request, res: Response) {
  try {
    const body = req.valid!.body as CreateAuthor;
    const author = await prisma.author.create({ data: body });
    res.status(201).json(author);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.status(409).json({ message: "Энэ email бүртгэлтэй байна" });
      return;
    }
    res.status(500).json({ message: "Зохиолч нэмэхэд алдаа гарлаа" });
  }
}

// GET /authors/:id/books
export async function getAuthorBooks(req: Request, res: Response) {
  try {
    const { id } = req.valid!.params as IdParams;
    const author = await prisma.author.findUnique({
      where: { id },
      include: { books: true },
    });
    if (!author) {
      res.status(404).json({ message: "Зохиолч олдсонгүй" });
      return;
    }
    res.json(author.books);
  } catch (error) {
    res.status(500).json({ message: "Номуудыг авахад алдаа гарлаа" });
  }
}
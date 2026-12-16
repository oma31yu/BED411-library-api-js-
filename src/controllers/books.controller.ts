import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import type { CreateBook, UpdateBook, ListQuery, IdParams } from "../schemas/book.js";

// Алхам 9 — Prisma where-ийн төрөл
function buildWhere(query: ListQuery): Prisma.BookWhereInput {
  const where: Prisma.BookWhereInput = {};

  if (query.authorId !== undefined) {
    where.authorId = query.authorId;
  }
  if (query.available !== undefined) {
    where.isAvailable = query.available === "true";
  }
  if (query.q) {
    where.title = { contains: query.q, mode: "insensitive" };
  }
  if (query.author) {
    where.author = {
      name: { contains: query.author, mode: "insensitive" }
    };
  }

  const price: Prisma.IntFilter = {};
  if (query.minPrice !== undefined) {
    price.gte = query.minPrice;
  }
  if (query.maxPrice !== undefined) {
    price.lte = query.maxPrice;
  }
  if (Object.keys(price).length > 0) {
    where.price = price;
  }

  return where;
}

function buildOrderBy(query: ListQuery): Prisma.BookOrderByWithRelationInput {
  return { [query.sort]: query.order };
}

function getPaging(query: ListQuery) {
  const { page, limit } = query;
  return { page, limit, skip: (page - 1) * limit };
}

function isPrismaError(error: unknown, code: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === code
  );
}

// GET /books
export async function getAllBooks(req: Request, res: Response) {
  try {
    const query = req.valid!.query as ListQuery;
    const { page, limit, skip } = getPaging(query);
    const where = buildWhere(query);
    const orderBy = buildOrderBy(query);

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: { author: true },
      }),
      prisma.book.count({ where }),
    ]);

    const pages = Math.ceil(total / limit);

    res.status(200).json({
      data: books,
      meta: { page, limit, total, pages },
    });
  } catch (error) {
    res.status(500).json({ message: "Номуудыг авахад алдаа гарлаа" });
  }
}

// GET /books/search?title=Node
export async function searchBooks(req: Request, res: Response) {
  try {
    const { title } = req.query;
    if (typeof title !== "string" || !title.trim()) {
      res.status(400).json({ message: "Хайх номын нэрийг оруулна уу" });
      return;
    }
    const books = await prisma.book.findMany({
      where: { title: { contains: title, mode: "insensitive" } },
      include: { author: true },
    });
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ message: "Ном хайхад алдаа гарлаа" });
  }
}

// GET /books/:id
export async function getBookById(req: Request, res: Response) {
  try {
    const { id } = req.valid!.params as IdParams;
    const book = await prisma.book.findUnique({
      where: { id },
      include: { author: true },
    });
    if (!book) {
      res.status(404).json({ message: "Ном олдсонгүй" });
      return;
    }
    res.status(200).json(book);
  } catch (error) {
    res.status(500).json({ message: "Ном авахад алдаа гарлаа" });
  }
}

// POST /books
export async function createBook(req: Request, res: Response) {
  try {
    const body = req.valid!.body as CreateBook;
    const book = await prisma.book.create({ data: body });
    res.status(201).json(book);
  } catch (error) {
    if (isPrismaError(error, "P2003")) {
      res.status(400).json({ message: "Зохиолч олдсонгүй" });
      return;
    }
    res.status(500).json({ message: "Ном нэмэхэд алдаа гарлаа" });
  }
}

// PATCH /books/:id
export async function updateBook(req: Request, res: Response) {
  try {
    const { id } = req.valid!.params as IdParams;
    const body = req.valid!.body as UpdateBook;
    const book = await prisma.book.update({
      where: { id },
      data: body,
    });
    res.status(200).json(book);
  } catch (error) {
    if (isPrismaError(error, "P2025")) {
      res.status(404).json({ message: "Ном олдсонгүй" });
      return;
    }
    if (isPrismaError(error, "P2003")) {
      res.status(400).json({ message: "Зохиолч олдсонгүй" });
      return;
    }
    res.status(500).json({ message: "Ном шинэчлэхэд алдаа гарлаа" });
  }
}

// DELETE /books/:id
export async function deleteBook(req: Request, res: Response) {
  try {
    const { id } = req.valid!.params as IdParams;
    await prisma.book.delete({ where: { id } });
    res.status(204).end();
  } catch (error) {
    if (isPrismaError(error, "P2025")) {
      res.status(404).json({ message: "Ном олдсонгүй" });
      return;
    }
    res.status(500).json({ message: "Ном устгахад алдаа гарлаа" });
  }
}
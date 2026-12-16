import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { badRequest, notFound } from "../errors.js";
import { getValid } from "../utils/valid.js";
import { toPage } from "../utils/page.js";
import type { CreateBook, UpdateBook, ListQuery, IdParams } from "../schemas/book.js";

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

// GET /books
export async function getAllBooks(req: Request, res: Response) {
  const query = getValid<ListQuery>(req, "query");
  if (
    query.minPrice !== undefined &&
    query.maxPrice !== undefined &&
    query.minPrice > query.maxPrice
  ) {
    throw badRequest("minPrice > maxPrice", "minPrice");
  }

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

  res.json(toPage(books, total, page, limit));
}

// GET /books/search?title=Node
export async function searchBooks(req: Request, res: Response) {
  const { title } = req.query;
  if (typeof title !== "string" || !title.trim()) {
    throw badRequest("Хайх номын нэрийг оруулна уу", "title");
  }
  const books = await prisma.book.findMany({
    where: { title: { contains: title, mode: "insensitive" } },
    include: { author: true },
  });
  res.json(books);
}

// GET /books/:id
export async function getBookById(req: Request, res: Response) {
  const { id } = getValid<IdParams>(req, "params");
  const book = await prisma.book.findUnique({
    where: { id },
    include: { author: true },
  });
  if (!book) {
    throw notFound("Ном");
  }
  res.json(book);
}

// POST /books — authorId олдохгүй бол P2003 → 400
export async function createBook(req: Request, res: Response) {
  const body = getValid<CreateBook>(req);
  const book = await prisma.book.create({ data: body });
  res.status(201).json(book);
}

// PATCH /books/:id — P2025 → 404
export async function updateBook(req: Request, res: Response) {
  const { id } = getValid<IdParams>(req, "params");
  const body = getValid<UpdateBook>(req);
  const book = await prisma.book.update({
    where: { id },
    data: body,
  });
  res.json(book);
}

// DELETE /books/:id — P2025 → 404
export async function deleteBook(req: Request, res: Response) {
  const { id } = getValid<IdParams>(req, "params");
  await prisma.book.delete({ where: { id } });
  res.status(204).end();
}
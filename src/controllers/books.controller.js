import { prisma } from "../db.js";

// GET /books — Алхам 7
export async function getAllBooks(req, res) {
  try {
    const books = await prisma.book.findMany({
      include: { author: true },
    });
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ message: "Номуудыг авахад алдаа гарлаа" });
  }
}

// GET /books/search?title=Node
export async function searchBooks(req, res) {
  try {
    const { title } = req.query;
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Хайх номын нэрийг оруулна уу" });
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
export async function getBookById(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Номын ID буруу байна" });
    }
    const book = await prisma.book.findUnique({
      where: { id },
      include: { author: true },
    });
    if (!book) {
      return res.status(404).json({ message: "Ном олдсонгүй" });
    }
    res.status(200).json(book);
  } catch (error) {
    res.status(500).json({ message: "Ном авахад алдаа гарлаа" });
  }
}

// POST /books — Алхам 8
export async function createBook(req, res) {
  try {
    const { title, price, authorId } = req.body;
    if (
      typeof title !== "string" || !title.trim() ||
      !Number.isInteger(price) || price < 0 ||
      !Number.isInteger(authorId)
    ) {
      return res.status(400).json({
        message: "Номын нэр, үнэ эсвэл authorId буруу байна",
      });
    }
    const book = await prisma.book.create({
      data: { title: title.trim(), price, authorId },
    });
    res.status(201).json(book);
  } catch (error) {
    if (error.code === "P2003") {
      return res.status(400).json({ message: "Зохиолч олдсонгүй" });
    }
    res.status(500).json({ message: "Ном нэмэхэд алдаа гарлаа" });
  }
}

// PATCH /books/:id
export async function updateBook(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Номын ID буруу байна" });
    }
    const allowedFields = ["title", "price", "authorId", "isAvailable"];
    const data = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => allowedFields.includes(key))
    );
    if (
      Object.keys(data).length === 0 ||
      (data.title !== undefined &&
        (typeof data.title !== "string" || !data.title.trim())) ||
      (data.price !== undefined &&
        (!Number.isInteger(data.price) || data.price < 0)) ||
      (data.authorId !== undefined && !Number.isInteger(data.authorId)) ||
      (data.isAvailable !== undefined && typeof data.isAvailable !== "boolean")
    ) {
      return res.status(400).json({ message: "Шинэчлэх мэдээлэл буруу байна" });
    }
    if (typeof data.title === "string") data.title = data.title.trim();

    const book = await prisma.book.update({ where: { id }, data });
    res.status(200).json(book);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Ном олдсонгүй" });
    }
    if (error.code === "P2003") {
      return res.status(400).json({ message: "Зохиолч олдсонгүй" });
    }
    res.status(500).json({ message: "Ном шинэчлэхэд алдаа гарлаа" });
  }
}

// DELETE /books/:id
export async function deleteBook(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Номын ID буруу байна" });
    }
    await prisma.book.delete({ where: { id } });
    res.status(204).end();
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Ном олдсонгүй" });
    }
    res.status(500).json({ message: "Ном устгахад алдаа гарлаа" });
  }
}
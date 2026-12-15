import { prisma } from "../db.js";

// GET /authors
export async function getAuthors(req, res) {
  try {
    const authors = await prisma.author.findMany();
    res.status(200).json(authors);
  } catch (error) {
    res.status(500).json({ message: "Зохиолчдыг авахад алдаа гарлаа" });
  }
}

// GET /authors/:id
export async function getAuthor(req, res) {
  try {
    const id = Number(req.params.id);
    const author = await prisma.author.findUnique({
      where: { id },
      include: { books: true },
    });
    if (!author) {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }
    res.status(200).json(author);
  } catch (error) {
    res.status(500).json({ message: "Зохиолч авахад алдаа гарлаа" });
  }
}

// POST /authors
export async function createAuthor(req, res) {
  try {
    const { name, email } = req.body;
    if (
      typeof name !== "string" || !name.trim() ||
      typeof email !== "string" || !email.trim()
    ) {
      return res.status(400).json({ message: "Нэр эсвэл email буруу байна" });
    }
    const author = await prisma.author.create({
      data: { name: name.trim(), email: email.trim() },
    });
    res.status(201).json(author);
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({ message: "Энэ email бүртгэлтэй байна" });
    }
    res.status(500).json({ message: "Зохиолч нэмэхэд алдаа гарлаа" });
  }
}

// Алхам 6 — GET /authors/:id/books
export async function getAuthorBooks(req, res) {
  try {
    const authorId = Number(req.params.id);
    const author = await prisma.author.findUnique({
      where: { id: authorId },
      include: { books: true },
    });
    if (!author) {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }
    res.json(author.books);
  } catch (error) {
    res.status(500).json({ message: "Номуудыг авахад алдаа гарлаа" });
  }
}
import { prisma } from "../db.js";

// GET /authors (Бие даалт #3: _count-аар зохиолч бүрийн номын тоог харуулна)
export async function getAuthors(req, res, next) {
  try {
    const authors = await prisma.author.findMany({
      include: {
        _count: {
          select: { books: true },
        },
      },
    });
    res.json(authors);
  } catch (err) {
    next(err);
  }
}

// GET /authors/:id
export async function getAuthor(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: "ID буруу байна" });
    }

    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        _count: {
          select: { books: true },
        },
      },
    });

    if (!author) {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }

    res.json(author);
  } catch (err) {
    next(err);
  }
}

// POST /authors
export async function createAuthor(req, res, next) {
  try {
    const { name, email } = req.body;
    const author = await prisma.author.create({
      data: { name, email },
    });
    res.status(201).json(author);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ message: "Энэ имэйл бүртгэлтэй байна" });
    }
    next(err);
  }
}

// GET /authors/:id/books (Алхам 6)
export async function getAuthorBooks(req, res, next) {
  try {
    const authorId = Number(req.params.id);
    if (Number.isNaN(authorId)) {
      return res.status(400).json({ message: "ID буруу байна" });
    }

    const author = await prisma.author.findUnique({
      where: { id: authorId },
      include: { books: true },
    });

    if (!author) {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }

    res.json(author.books);
  } catch (err) {
    next(err);
  }
}

// POST /authors/:id/books (Бие даалт #1: URL дахь зохиолчид ном нэмнэ)
export async function createAuthorBook(req, res, next) {
  try {
    const authorId = Number(req.params.id);
    if (Number.isNaN(authorId)) {
      return res.status(400).json({ message: "ID буруу байна" });
    }

    const { title, price, isAvailable } = req.body;

    const book = await prisma.book.create({
      data: {
        title,
        price,
        ...(isAvailable !== undefined ? { isAvailable } : {}),
        authorId,
      },
      include: { author: true },
    });

    res.status(201).json(book);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }
    next(err);
  }
}

// DELETE /authors/:id (Бие даалт #2: Номтой бол 409 буцаана)
export async function deleteAuthor(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: "ID буруу байна" });
    }

    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        _count: {
          select: { books: true },
        },
      },
    });

    if (!author) {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }

    if (author._count.books > 0) {
      return res.status(409).json({
        message: "Номтой зохиолчийг устгах боломжгүй",
      });
    }

    await prisma.author.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
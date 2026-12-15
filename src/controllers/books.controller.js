import { prisma } from "../db.js";

// Seminar 9 — шүүлтүүр (where) бэлдэх
function buildWhere(query) {
  const where = {};

  if (query.authorId) {
    const id = Number(query.authorId);
    if (Number.isNaN(id)) {
      throw { status: 400, message: "authorId тоо байх ёстой" };
    }
    where.authorId = id;
  }
  if (query.available) {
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

  const price = {};
  if (query.minPrice) {
    const min = Number(query.minPrice);
    if (Number.isNaN(min)) {
      throw { status: 400, message: "minPrice тоо байх ёстой" };
    }
    price.gte = min;
  }
  if (query.maxPrice) {
    const max = Number(query.maxPrice);
    if (Number.isNaN(max)) {
      throw { status: 400, message: "maxPrice тоо байх ёстой" };
    }
    price.lte = max;
  }

  if (Object.keys(price).length > 0) {
    where.price = price;
  }

  return where;
}

// Seminar 9 — эрэмбэлэх (orderBy) бэлдэх
function buildOrderBy(query) {
  const allowed = ["title", "price", "createdAt"];
  const sort = allowed.includes(query.sort) ? query.sort : "createdAt";
  const order = query.order === "asc" ? "asc" : "desc";
  return { [sort]: order };
}

// Seminar 10 — Алхам 1: page, limit унших
function getPaging(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Number(query.limit) || 10);
  return { page, limit, skip: (page - 1) * limit };
}

// GET /books — шүүх, хайх, эрэмбэлэх, хуудаслах
export async function getAllBooks(req, res) {
  try {
    // Алхам 2 — skip, take
    const { page, limit, skip } = getPaging(req.query);
    const where = buildWhere(req.query);
    const orderBy = buildOrderBy(req.query);

    // Алхам 3 — нийт тоо (count-д findMany-тэй ижил where)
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

    // Алхам 4 — meta-тай хариу
    res.status(200).json({
      data: books,
      meta: { page, limit, total, pages },
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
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

// POST /books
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
import { Router } from "express";
import * as c from "../controllers/books.controller.js";
import { validate } from "../middleware/validate.js";
import { auth, requireRole } from "../middleware/auth.js";
import {
  createBookSchema,
  updateBookSchema,
  listQuerySchema,
  idParams
} from "../schemas/book.js";

const router = Router();

router.get("/search", c.searchBooks);
router.get("/", validate(listQuerySchema, "query"), c.getAllBooks);
router.get("/:id", validate(idParams, "params"), c.getBookById);

router.post("/", auth, validate(createBookSchema), c.createBook);
router.patch(
  "/:id",
  auth,
  validate(idParams, "params"),
  validate(updateBookSchema),
  c.updateBook
);
router.delete(
  "/:id",
  auth,
  requireRole("ADMIN"),
  validate(idParams, "params"),
  c.deleteBook
);

export default router;

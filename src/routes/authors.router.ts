import { Router } from "express";
import * as c from "../controllers/authors.controller.js";
import { validate } from "../middleware/validate.js";
import { auth, requireRole } from "../middleware/auth.js";
import { idParams, pageQuerySchema } from "../schemas/book.js";
import { createAuthorSchema } from "../schemas/author.js";

const router = Router();

router.get("/", validate(pageQuerySchema, "query"), c.getAuthors);
router.get("/:id", validate(idParams, "params"), c.getAuthor);
router.get(
  "/:id/books",
  validate(idParams, "params"),
  validate(pageQuerySchema, "query"),
  c.getAuthorBooks
);

router.post("/", auth, validate(createAuthorSchema), c.createAuthor);
router.delete(
  "/:id",
  auth,
  requireRole("ADMIN"),
  validate(idParams, "params"),
  c.deleteAuthor
);

export default router;

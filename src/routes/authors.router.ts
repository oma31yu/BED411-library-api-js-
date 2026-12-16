import { Router } from "express";
import * as c from "../controllers/authors.controller.js";
import { validate } from "../middleware/validate.js";
import { idParams } from "../schemas/book.js";
import { createAuthorSchema } from "../schemas/author.js";

const router = Router();
router.get("/", c.getAuthors);
router.get("/:id", validate(idParams, "params"), c.getAuthor);
router.post("/", validate(createAuthorSchema), c.createAuthor);
router.get("/:id/books", validate(idParams, "params"), c.getAuthorBooks);

export default router;
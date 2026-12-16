import { Router } from "express";
import * as c from "../controllers/authors.controller.js";
import { validate } from "../middleware/validate.js";
import { idParams } from "../schemas/book.js";

const router = Router();
router.get("/", c.getAuthors);
router.get("/:id", validate(idParams, "params"), c.getAuthor);
router.post("/", c.createAuthor);
router.get("/:id/books", validate(idParams, "params"), c.getAuthorBooks);

export default router;
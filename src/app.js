import express from "express";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import fs from "node:fs";
import booksRouter from "./routes/books.router.js";
import authorsRouter from "./routes/authors.router.js";
import { logger } from "./middlewares/logger.js";
import { notFound, errorHandler } from "./middlewares/error.js";

const app = express();

app.use(express.json());
app.use(logger);

// Seminar 11 — /docs холбох (route-уудаас өмнө, 404-ийн өмнө)
const spec = YAML.parse(fs.readFileSync("./openapi.yaml", "utf8"));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));

app.use("/books", booksRouter);
app.use("/authors", authorsRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
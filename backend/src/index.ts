import "dotenv/config";
import express from "express";
import type { Request, Response, NextFunction } from "express";
import cors from "cors";
import multer from "multer";
import { db } from "./db.js";
import authRouter from "./routes/auth.js";
import booksRouter from "./routes/books.js";
import usersRouter from "./routes/users.js";
import requestsRouter from "./routes/requests.js";
import subjectsRouter from "./routes/subjects.js";
import adminRouter from "./routes/admin.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.get("/api/health", async (req, res) => {
  await db.query("SELECT 1");
  res.json({ status: "ok", database: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/books", booksRouter);
app.use("/api/users", usersRouter);
app.use("/api/requests", requestsRouter);
app.use("/api/subjects", subjectsRouter);
app.use("/api/admin", adminRouter);

app.use((err: Error & { type?: string }, req: Request, res: Response, next: NextFunction) => {
  if (err.type === "entity.parse.failed") {
    res.status(400).json({ message: "Neispravni podaci." });
    return;
  }

  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE" ? "Slika je prevelika (najviše 5 MB)." : "Neispravna slika.";
    res.status(400).json({ message });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Došlo je do greške na serveru." });
});

app.listen(port, () => {
  console.log(`Server radi na http://localhost:${port}`);
});

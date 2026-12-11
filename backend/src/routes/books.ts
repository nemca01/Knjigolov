import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../db.js";
import { formatBook } from "../formatBook.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { upload, deleteImage } from "../upload.js";

const router = Router();

const CONDITIONS = ["Kao novo", "Odlično", "Dobro", "Polovno"];

const SELECT_BOOKS = `
  SELECT books.*, users.first_name, users.last_name
  FROM books
  JOIN users ON users.id = books.owner_id
`;

async function findBook(id: number) {
  const [rows] = await db.query<RowDataPacket[]>(`${SELECT_BOOKS} WHERE books.id = ?`, [id]);
  return rows[0];
}

function validateBook(body: any) {
  const title = String(body.title ?? "").trim();
  const author = String(body.author ?? "").trim();
  const subject = String(body.subject ?? "").trim();
  const year = Number(body.year);
  const condition = String(body.condition ?? "");
  const price = body.price === null ? null : Number(body.price);

  if (!title || !author || !subject) {
    return { error: "Popuni naslov, autora i predmet." };
  }
  if (title.length > 255 || author.length > 255 || subject.length > 255) {
    return { error: "Naslov, autor i predmet mogu imati najviše 255 karaktera." };
  }
  if (![1, 2, 3].includes(year)) {
    return { error: "Izaberi godinu studija (1, 2 ili 3)." };
  }
  if (!CONDITIONS.includes(condition)) {
    return { error: "Izaberi stanje knjige." };
  }
  if (price !== null && (!Number.isInteger(price) || price < 1 || price > 100000)) {
    return { error: "Cena mora biti ceo broj od 1 do 100.000 dinara, ili izaberi Poklanjam." };
  }

  return { book: { title, author, subject, year, condition, price } };
}

async function loadOwnBook(req: Request, res: Response, next: NextFunction) {
  const id = Number(req.params.id);
  const book = Number.isInteger(id) ? await findBook(id) : undefined;

  if (!book) {
    res.status(404).json({ message: "Oglas nije pronađen." });
    return;
  }
  if (book.owner_id !== res.locals.userId) {
    res.status(403).json({ message: "Ovo nije tvoj oglas." });
    return;
  }

  res.locals.book = book;
  next();
}

router.get("/", async (req, res) => {
  const [rows] = await db.query<RowDataPacket[]>(
    `${SELECT_BOOKS} ORDER BY books.created_at DESC, books.id DESC`,
  );
  res.json(rows.map(formatBook));
});

router.get("/mine", requireAuth, async (req, res) => {
  const [rows] = await db.query<RowDataPacket[]>(
    `${SELECT_BOOKS} WHERE books.owner_id = ? ORDER BY books.created_at DESC, books.id DESC`,
    [res.locals.userId],
  );
  res.json(rows.map(formatBook));
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const book = Number.isInteger(id) ? await findBook(id) : undefined;

  if (!book) {
    res.status(404).json({ message: "Oglas nije pronađen." });
    return;
  }

  res.json(formatBook(book));
});

router.post("/", requireAuth, async (req, res) => {
  const result = validateBook(req.body ?? {});
  if ("error" in result) {
    res.status(400).json({ message: result.error });
    return;
  }

  const { title, author, subject, year, condition, price } = result.book;
  const [insert] = await db.query<ResultSetHeader>(
    "INSERT INTO books (title, author, subject, year, book_condition, price, owner_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [title, author, subject, year, condition, price, res.locals.userId],
  );

  res.status(201).json(formatBook(await findBook(insert.insertId)));
});

router.put("/:id", requireAuth, loadOwnBook, async (req, res) => {
  const result = validateBook(req.body ?? {});
  if ("error" in result) {
    res.status(400).json({ message: result.error });
    return;
  }

  const { title, author, subject, year, condition, price } = result.book;
  await db.query(
    "UPDATE books SET title = ?, author = ?, subject = ?, year = ?, book_condition = ?, price = ? WHERE id = ?",
    [title, author, subject, year, condition, price, res.locals.book.id],
  );

  res.json(formatBook(await findBook(res.locals.book.id)));
});

router.delete("/:id", requireAuth, loadOwnBook, async (req, res) => {
  await db.query("DELETE FROM books WHERE id = ?", [res.locals.book.id]);
  await deleteImage(res.locals.book.image_url);
  res.status(204).end();
});

router.post("/:id/image", requireAuth, loadOwnBook, upload.single("image"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ message: "Izaberi sliku (JPG, PNG ili WEBP)." });
    return;
  }

  await db.query("UPDATE books SET image_url = ? WHERE id = ?", [req.file.filename, res.locals.book.id]);
  await deleteImage(res.locals.book.image_url);

  res.json(formatBook(await findBook(res.locals.book.id)));
});

router.delete("/:id/image", requireAuth, loadOwnBook, async (req, res) => {
  await db.query("UPDATE books SET image_url = NULL WHERE id = ?", [res.locals.book.id]);
  await deleteImage(res.locals.book.image_url);

  res.json(formatBook(await findBook(res.locals.book.id)));
});

export default router;

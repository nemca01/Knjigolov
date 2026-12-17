import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../db.js";
import { formatBook } from "../formatBook.js";
import { formatRequest } from "../formatRequest.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { upload, deleteImage } from "../upload.js";
import { findRequest } from "./requests.js";

const router = Router();

const CONDITIONS = ["Kao novo", "Odlično", "Dobro", "Polovno"];

const SELECT_BOOKS = `
  SELECT books.*, users.first_name, users.last_name,
    subjects.name AS subject_name,
    subjects.year,
    (SELECT ROUND(AVG(score), 1) FROM ratings WHERE rated_id = books.owner_id) AS owner_rating,
    (SELECT COUNT(*) FROM ratings WHERE rated_id = books.owner_id) AS owner_rating_count
  FROM books
  JOIN users ON users.id = books.owner_id
  JOIN subjects ON subjects.id = books.subject_id
`;

export async function findBook(id: number) {
  const [rows] = await db.query<RowDataPacket[]>(`${SELECT_BOOKS} WHERE books.id = ?`, [id]);
  return rows[0];
}

async function validateBook(body: any) {
  const title = String(body.title ?? "").trim();
  const author = String(body.author ?? "").trim();
  const subjectId = Number(body.subjectId);
  const condition = String(body.condition ?? "");
  const price = body.price === null ? null : Number(body.price);

  if (!title || !author) {
    return { error: "Popuni naslov i autora." };
  }
  if (title.length > 255 || author.length > 255) {
    return { error: "Naslov i autor mogu imati najviše 255 karaktera." };
  }
  if (!Number.isInteger(subjectId)) {
    return { error: "Izaberi predmet." };
  }
  const [subjects] = await db.query<RowDataPacket[]>("SELECT id FROM subjects WHERE id = ?", [subjectId]);
  if (subjects.length === 0) {
    return { error: "Izaberi predmet." };
  }
  if (!CONDITIONS.includes(condition)) {
    return { error: "Izaberi stanje knjige." };
  }
  if (price !== null && (!Number.isInteger(price) || price < 1 || price > 100000)) {
    return { error: "Cena mora biti ceo broj od 1 do 100.000 dinara, ili izaberi Poklanjam." };
  }

  return { book: { title, author, subjectId, condition, price } };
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

function checkNotTaken(req: Request, res: Response, next: NextFunction) {
  if (res.locals.book.status === "taken") {
    res.status(409).json({ message: "Preuzet oglas ne može da se menja." });
    return;
  }

  next();
}

function readNumber(value: unknown) {
  const text = String(value ?? "").trim();
  return text === "" ? null : Number(text);
}

function isValidPrice(price: number | null) {
  return price === null || (Number.isInteger(price) && price >= 0);
}

function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, "\\$&");
}

router.get("/", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  const year = readNumber(req.query.year);
  const minPrice = readNumber(req.query.minPrice);
  const maxPrice = readNumber(req.query.maxPrice);

  if (year !== null && ![1, 2, 3].includes(year)) {
    res.status(400).json({ message: "Izaberi godinu studija (1, 2 ili 3)." });
    return;
  }
  if (!isValidPrice(minPrice) || !isValidPrice(maxPrice)) {
    res.status(400).json({ message: "Cena u filteru mora biti ceo broj, 0 ili veći." });
    return;
  }

  const conditions: string[] = ["books.status <> 'taken'"];
  const params: (string | number)[] = [];

  if (q) {
    conditions.push("(books.title LIKE ? OR subjects.name LIKE ?)");
    params.push(`%${escapeLike(q)}%`, `%${escapeLike(q)}%`);
  }
  if (year !== null) {
    conditions.push("subjects.year = ?");
    params.push(year);
  }
  if (minPrice !== null) {
    conditions.push("COALESCE(books.price, 0) >= ?");
    params.push(minPrice);
  }
  if (maxPrice !== null) {
    conditions.push("COALESCE(books.price, 0) <= ?");
    params.push(maxPrice);
  }

  const [rows] = await db.query<RowDataPacket[]>(
    `${SELECT_BOOKS} WHERE ${conditions.join(" AND ")} ORDER BY books.created_at DESC, books.id DESC`,
    params,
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
  const result = await validateBook(req.body ?? {});
  if ("error" in result) {
    res.status(400).json({ message: result.error });
    return;
  }

  const { title, author, subjectId, condition, price } = result.book;
  const [insert] = await db.query<ResultSetHeader>(
    "INSERT INTO books (title, author, subject_id, book_condition, price, owner_id) VALUES (?, ?, ?, ?, ?, ?)",
    [title, author, subjectId, condition, price, res.locals.userId],
  );

  res.status(201).json(formatBook(await findBook(insert.insertId)));
});

router.put("/:id", requireAuth, loadOwnBook, checkNotTaken, async (req, res) => {
  const result = await validateBook(req.body ?? {});
  if ("error" in result) {
    res.status(400).json({ message: result.error });
    return;
  }

  const { title, author, subjectId, condition, price } = result.book;
  await db.query(
    "UPDATE books SET title = ?, author = ?, subject_id = ?, book_condition = ?, price = ? WHERE id = ?",
    [title, author, subjectId, condition, price, res.locals.book.id],
  );

  res.json(formatBook(await findBook(res.locals.book.id)));
});

router.put("/:id/taken", requireAuth, loadOwnBook, async (req, res) => {
  if (res.locals.book.status === "taken") {
    res.status(409).json({ message: "Knjiga je već označena kao preuzeta." });
    return;
  }

  await db.query("UPDATE books SET status = 'taken' WHERE id = ?", [res.locals.book.id]);
  await db.query("UPDATE requests SET status = 'rejected' WHERE book_id = ? AND status = 'pending'", [res.locals.book.id]);

  res.json(formatBook(await findBook(res.locals.book.id)));
});

router.delete("/:id", requireAuth, loadOwnBook, async (req, res) => {
  await db.query("DELETE FROM books WHERE id = ?", [res.locals.book.id]);
  await deleteImage(res.locals.book.image_url);
  res.status(204).end();
});

router.post("/:id/image", requireAuth, loadOwnBook, checkNotTaken, upload.single("image"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ message: "Izaberi sliku (JPG, PNG ili WEBP)." });
    return;
  }

  await db.query("UPDATE books SET image_url = ? WHERE id = ?", [req.file.filename, res.locals.book.id]);
  await deleteImage(res.locals.book.image_url);

  res.json(formatBook(await findBook(res.locals.book.id)));
});

router.post("/:id/requests", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const book = Number.isInteger(id) ? await findBook(id) : undefined;

  if (!book) {
    res.status(404).json({ message: "Oglas nije pronađen." });
    return;
  }
  if (book.owner_id === res.locals.userId) {
    res.status(400).json({ message: "Ne možeš poslati zahtev za svoj oglas." });
    return;
  }
  if (book.status !== "available") {
    res.status(409).json({ message: "Knjiga više nije dostupna." });
    return;
  }

  const message = String(req.body?.message ?? "").trim();
  if (message.length > 500) {
    res.status(400).json({ message: "Poruka može imati najviše 500 karaktera." });
    return;
  }

  const [existing] = await db.query<RowDataPacket[]>(
    "SELECT id FROM requests WHERE book_id = ? AND requester_id = ? AND status = 'pending'",
    [book.id, res.locals.userId],
  );
  if (existing.length > 0) {
    res.status(409).json({ message: "Već si poslao zahtev za ovu knjigu." });
    return;
  }

  const [insert] = await db.query<ResultSetHeader>(
    "INSERT INTO requests (book_id, requester_id, message) VALUES (?, ?, ?)",
    [book.id, res.locals.userId, message || null],
  );

  res.status(201).json(formatRequest(await findRequest(insert.insertId)));
});

router.delete("/:id/image", requireAuth, loadOwnBook, checkNotTaken, async (req, res) => {
  await db.query("UPDATE books SET image_url = NULL WHERE id = ?", [res.locals.book.id]);
  await deleteImage(res.locals.book.image_url);

  res.json(formatBook(await findBook(res.locals.book.id)));
});

export default router;

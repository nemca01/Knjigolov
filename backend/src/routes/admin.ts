import { Router } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../db.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { deleteImage } from "../upload.js";
import { findBook } from "./books.js";

const router = Router();

router.use(requireAuth, requireAdmin);

router.post("/subjects", async (req, res) => {
  const body = req.body ?? {};
  const name = String(body.name ?? "").trim();
  const year = Number(body.year);

  if (!name) {
    res.status(400).json({ message: "Unesi naziv predmeta." });
    return;
  }
  if (name.length > 255) {
    res.status(400).json({ message: "Naziv predmeta može imati najviše 255 karaktera." });
    return;
  }
  if (![1, 2, 3].includes(year)) {
    res.status(400).json({ message: "Izaberi godinu studija (1, 2 ili 3)." });
    return;
  }

  const [existing] = await db.query<RowDataPacket[]>("SELECT id FROM subjects WHERE name = ?", [name]);
  if (existing.length > 0) {
    res.status(409).json({ message: "Predmet sa ovim nazivom već postoji." });
    return;
  }

  const [insert] = await db.query<ResultSetHeader>("INSERT INTO subjects (name, year) VALUES (?, ?)", [name, year]);

  res.status(201).json({ id: insert.insertId, name, year });
});

router.delete("/books/:id", async (req, res) => {
  const id = Number(req.params.id);
  const book = Number.isInteger(id) ? await findBook(id) : undefined;

  if (!book) {
    res.status(404).json({ message: "Oglas nije pronađen." });
    return;
  }

  await db.query("DELETE FROM books WHERE id = ?", [book.id]);
  await deleteImage(book.image_url);
  res.status(204).end();
});

export default router;

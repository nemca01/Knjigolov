import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import type { RowDataPacket } from "mysql2";
import { db } from "../db.js";
import { formatUser } from "../formatUser.js";
import { formatRating } from "../formatRating.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { upload, deleteImage } from "../upload.js";

const router = Router();

const INDEX_PREFIXES = ["IT", "ET", "MIT", "VD"];
const INDEX_PATTERN = new RegExp(`^(${INDEX_PREFIXES.join("|")}) ?\\d{1,4}/\\d{2}$`);

async function loadUser(req: Request, res: Response, next: NextFunction) {
  const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM users WHERE id = ?", [res.locals.userId]);

  if (rows.length === 0) {
    res.status(404).json({ message: "Korisnik ne postoji." });
    return;
  }

  res.locals.user = rows[0];
  next();
}

async function findUser(id: number) {
  const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM users WHERE id = ?", [id]);
  return rows[0];
}

const SELECT_RATINGS = `
  SELECT ratings.*, rater.first_name AS rater_first_name, rater.last_name AS rater_last_name
  FROM ratings
  JOIN users AS rater ON rater.id = ratings.rater_id
`;

export async function findRating(id: number) {
  const [rows] = await db.query<RowDataPacket[]>(`${SELECT_RATINGS} WHERE ratings.id = ?`, [id]);
  return rows[0];
}

router.get("/:id/ratings", async (req, res) => {
  const id = Number(req.params.id);
  const user = Number.isInteger(id) ? await findUser(id) : undefined;

  if (!user) {
    res.status(404).json({ message: "Korisnik ne postoji." });
    return;
  }

  const [rows] = await db.query<RowDataPacket[]>(
    `${SELECT_RATINGS} WHERE ratings.rated_id = ? ORDER BY ratings.created_at DESC, ratings.id DESC`,
    [user.id],
  );
  const [summary] = await db.query<RowDataPacket[]>(
    "SELECT ROUND(AVG(score), 1) AS average FROM ratings WHERE rated_id = ?",
    [user.id],
  );
  const average = summary[0].average === null ? null : Number(summary[0].average);

  res.json({ average, count: rows.length, ratings: rows.map(formatRating) });
});

router.use(requireAuth, loadUser);

router.put("/me", async (req, res) => {
  const body = req.body ?? {};
  const firstName = String(body.firstName ?? "").trim();
  const lastName = String(body.lastName ?? "").trim();
  const index = String(body.index ?? "").trim().toUpperCase();
  const year = Number(body.year);

  if (!firstName || !lastName) {
    res.status(400).json({ message: "Unesi ime i prezime." });
    return;
  }
  if (firstName.length > 100 || lastName.length > 100) {
    res.status(400).json({ message: "Ime i prezime mogu imati najviše 100 karaktera." });
    return;
  }
  if (!index) {
    res.status(400).json({ message: "Unesi broj indeksa." });
    return;
  }
  if (!INDEX_PATTERN.test(index)) {
    res.status(400).json({ message: "Broj indeksa nije ispravan (npr. IT12/23)." });
    return;
  }
  if (![1, 2, 3].includes(year)) {
    res.status(400).json({ message: "Izaberi godinu studija (1, 2 ili 3)." });
    return;
  }

  await db.query(
    "UPDATE users SET first_name = ?, last_name = ?, student_index = ?, year = ? WHERE id = ?",
    [firstName, lastName, index, year, res.locals.user.id],
  );

  res.json(formatUser(await findUser(res.locals.user.id)));
});

router.put("/me/password", async (req, res) => {
  const body = req.body ?? {};
  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");

  if (!currentPassword || !newPassword) {
    res.status(400).json({ message: "Popuni sva polja." });
    return;
  }
  if (newPassword.length < 8) {
    res.status(400).json({ message: "Nova lozinka mora imati najmanje 8 karaktera." });
    return;
  }
  if (newPassword === currentPassword) {
    res.status(400).json({ message: "Nova lozinka mora biti različita od trenutne." });
    return;
  }
  if (!(await bcrypt.compare(currentPassword, res.locals.user.password_hash))) {
    res.status(400).json({ message: "Trenutna lozinka nije tačna." });
    return;
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await db.query("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, res.locals.user.id]);

  res.status(204).end();
});

router.delete("/me", async (req, res) => {
  const [books] = await db.query<RowDataPacket[]>("SELECT image_url FROM books WHERE owner_id = ?", [res.locals.user.id]);

  await db.query("DELETE FROM users WHERE id = ?", [res.locals.user.id]);

  for (const book of books) {
    await deleteImage(book.image_url);
  }
  await deleteImage(res.locals.user.photo_url);

  res.status(204).end();
});

router.post("/me/photo", upload.single("photo"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ message: "Izaberi sliku (JPG, PNG ili WEBP)." });
    return;
  }

  await db.query("UPDATE users SET photo_url = ? WHERE id = ?", [req.file.filename, res.locals.user.id]);
  await deleteImage(res.locals.user.photo_url);

  res.json(formatUser(await findUser(res.locals.user.id)));
});

router.delete("/me/photo", async (req, res) => {
  await db.query("UPDATE users SET photo_url = NULL WHERE id = ?", [res.locals.user.id]);
  await deleteImage(res.locals.user.photo_url);

  res.json(formatUser(await findUser(res.locals.user.id)));
});

export default router;

import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../db.js";
import { formatUser } from "../formatUser.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

function createToken(userId: number) {
  return jwt.sign({ userId }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
}

router.post("/register", async (req, res) => {
  const body = req.body ?? {};
  const firstName = String(body.firstName ?? "").trim();
  const lastName = String(body.lastName ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const domain = process.env.EMAIL_DOMAIN;

  if (!firstName || !lastName) {
    res.status(400).json({ message: "Unesi ime i prezime." });
    return;
  }
  if (firstName.length > 100 || lastName.length > 100) {
    res.status(400).json({ message: "Ime i prezime mogu imati najviše 100 karaktera." });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+$/.test(email) || !email.endsWith("@" + domain)) {
    res.status(400).json({ message: `Koristi fakultetski mejl (@${domain}).` });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ message: "Lozinka mora imati najmanje 8 karaktera." });
    return;
  }

  const [existing] = await db.query<RowDataPacket[]>("SELECT id FROM users WHERE email = ?", [email]);
  if (existing.length > 0) {
    res.status(409).json({ message: "Nalog sa ovim mejlom već postoji." });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await db.query<ResultSetHeader>(
    "INSERT INTO users (email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?)",
    [email, passwordHash, firstName, lastName],
  );
  const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM users WHERE id = ?", [result.insertId]);

  res.status(201).json({ token: createToken(result.insertId), user: formatUser(rows[0]) });
});

router.post("/login", async (req, res) => {
  const body = req.body ?? {};
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!email || !password) {
    res.status(400).json({ message: "Unesi mejl i lozinku." });
    return;
  }

  const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM users WHERE email = ?", [email]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    res.status(401).json({ message: "Pogrešan mejl ili lozinka." });
    return;
  }

  res.json({ token: createToken(user.id), user: formatUser(user) });
});

router.get("/me", requireAuth, async (req, res) => {
  const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM users WHERE id = ?", [res.locals.userId]);

  if (rows.length === 0) {
    res.status(404).json({ message: "Korisnik ne postoji." });
    return;
  }

  res.json(formatUser(rows[0]));
});

export default router;

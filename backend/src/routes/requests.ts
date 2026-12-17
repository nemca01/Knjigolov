import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../db.js";
import { formatRequest } from "../formatRequest.js";
import { formatRating } from "../formatRating.js";
import { findRating } from "./users.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

const SELECT_REQUESTS = `
  SELECT requests.*,
    books.title AS book_title,
    books.image_url AS book_image_url,
    books.owner_id,
    requester.first_name AS requester_first_name,
    requester.last_name AS requester_last_name,
    requester.email AS requester_email,
    owner.first_name AS owner_first_name,
    owner.last_name AS owner_last_name,
    owner.email AS owner_email,
    EXISTS (SELECT 1 FROM ratings WHERE ratings.request_id = requests.id AND ratings.rater_id = requests.requester_id) AS rated_by_requester,
    EXISTS (SELECT 1 FROM ratings WHERE ratings.request_id = requests.id AND ratings.rater_id = books.owner_id) AS rated_by_owner
  FROM requests
  JOIN books ON books.id = requests.book_id
  JOIN users AS requester ON requester.id = requests.requester_id
  JOIN users AS owner ON owner.id = books.owner_id
`;

export async function findRequest(id: number) {
  const [rows] = await db.query<RowDataPacket[]>(`${SELECT_REQUESTS} WHERE requests.id = ?`, [id]);
  return rows[0];
}

async function loadRequest(req: Request, res: Response, next: NextFunction) {
  const id = Number(req.params.id);
  const request = Number.isInteger(id) ? await findRequest(id) : undefined;

  if (!request) {
    res.status(404).json({ message: "Zahtev nije pronađen." });
    return;
  }

  res.locals.request = request;
  next();
}

function checkBookOwner(req: Request, res: Response, next: NextFunction) {
  const request = res.locals.request;

  if (request.owner_id !== res.locals.userId) {
    res.status(403).json({ message: "Ovo nije zahtev za tvoj oglas." });
    return;
  }
  if (request.status !== "pending") {
    res.status(409).json({ message: "Na ovaj zahtev je već odgovoreno." });
    return;
  }

  next();
}

router.use(requireAuth);

router.get("/received", async (req, res) => {
  const [rows] = await db.query<RowDataPacket[]>(
    `${SELECT_REQUESTS} WHERE books.owner_id = ? ORDER BY requests.created_at DESC, requests.id DESC`,
    [res.locals.userId],
  );
  res.json(rows.map(formatRequest));
});

router.get("/sent", async (req, res) => {
  const [rows] = await db.query<RowDataPacket[]>(
    `${SELECT_REQUESTS} WHERE requests.requester_id = ? ORDER BY requests.created_at DESC, requests.id DESC`,
    [res.locals.userId],
  );
  res.json(rows.map(formatRequest));
});

router.put("/:id/accept", loadRequest, checkBookOwner, async (req, res) => {
  const request = res.locals.request;

  const [result] = await db.query<ResultSetHeader>(
    "UPDATE books SET status = 'reserved' WHERE id = ? AND status = 'available'",
    [request.book_id],
  );
  if (result.affectedRows === 0) {
    res.status(409).json({ message: "Knjiga više nije dostupna." });
    return;
  }

  await db.query("UPDATE requests SET status = 'accepted' WHERE id = ?", [request.id]);
  await db.query("UPDATE requests SET status = 'rejected' WHERE book_id = ? AND status = 'pending'", [request.book_id]);

  res.json(formatRequest(await findRequest(request.id)));
});

router.put("/:id/reject", loadRequest, checkBookOwner, async (req, res) => {
  await db.query("UPDATE requests SET status = 'rejected' WHERE id = ?", [res.locals.request.id]);
  res.json(formatRequest(await findRequest(res.locals.request.id)));
});

router.post("/:id/rating", loadRequest, async (req, res) => {
  const request = res.locals.request;
  const userId = res.locals.userId;

  if (userId !== request.owner_id && userId !== request.requester_id) {
    res.status(403).json({ message: "Ovo nije tvoj zahtev." });
    return;
  }
  if (request.status !== "accepted") {
    res.status(409).json({ message: "Možeš oceniti samo posle prihvaćenog zahteva." });
    return;
  }

  const body = req.body ?? {};
  const score = Number(body.score);
  const comment = String(body.comment ?? "").trim();

  if (!Number.isInteger(score) || score < 1 || score > 5) {
    res.status(400).json({ message: "Ocena mora biti ceo broj od 1 do 5." });
    return;
  }
  if (comment.length > 500) {
    res.status(400).json({ message: "Komentar može imati najviše 500 karaktera." });
    return;
  }

  const [existing] = await db.query<RowDataPacket[]>(
    "SELECT id FROM ratings WHERE request_id = ? AND rater_id = ?",
    [request.id, userId],
  );
  if (existing.length > 0) {
    res.status(409).json({ message: "Već si dao ocenu za ovaj zahtev." });
    return;
  }

  const ratedId = userId === request.owner_id ? request.requester_id : request.owner_id;
  const [insert] = await db.query<ResultSetHeader>(
    "INSERT INTO ratings (request_id, rater_id, rated_id, score, comment) VALUES (?, ?, ?, ?, ?)",
    [request.id, userId, ratedId, score, comment || null],
  );

  res.status(201).json(formatRating(await findRating(insert.insertId)));
});

router.delete("/:id", loadRequest, async (req, res) => {
  const request = res.locals.request;

  if (request.requester_id !== res.locals.userId) {
    res.status(403).json({ message: "Ovo nije tvoj zahtev." });
    return;
  }
  if (request.status !== "pending") {
    res.status(409).json({ message: "Na ovaj zahtev je već odgovoreno." });
    return;
  }

  await db.query("DELETE FROM requests WHERE id = ?", [request.id]);
  res.status(204).end();
});

export default router;

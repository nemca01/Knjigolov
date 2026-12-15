import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../db.js";
import { formatRequest } from "../formatRequest.js";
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
    owner.email AS owner_email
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
    res.status(409).json({ message: "Knjiga je već rezervisana." });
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

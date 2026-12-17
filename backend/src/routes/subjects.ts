import { Router } from "express";
import type { RowDataPacket } from "mysql2";
import { db } from "../db.js";

const router = Router();

router.get("/", async (req, res) => {
  const yearText = String(req.query.year ?? "").trim();
  const year = yearText === "" ? null : Number(yearText);

  if (year !== null && ![1, 2, 3].includes(year)) {
    res.status(400).json({ message: "Izaberi godinu studija (1, 2 ili 3)." });
    return;
  }

  const where = year === null ? "" : "WHERE year = ?";
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT id, name, year FROM subjects ${where} ORDER BY year, name`,
    year === null ? [] : [year],
  );
  res.json(rows);
});

export default router;

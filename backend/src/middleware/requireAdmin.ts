import type { Request, Response, NextFunction } from "express";
import type { RowDataPacket } from "mysql2";
import { db } from "../db.js";

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const [rows] = await db.query<RowDataPacket[]>("SELECT role FROM users WHERE id = ?", [res.locals.userId]);

  if (rows[0]?.role !== "admin") {
    res.status(403).json({ message: "Samo admin može ovo da uradi." });
    return;
  }

  next();
}

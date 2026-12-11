import multer from "multer";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const UPLOADS_DIR = "uploads";

const extensions: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOADS_DIR,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + extensions[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype in extensions),
});

export async function deleteImage(filename: string | null) {
  if (!filename) return;
  await fs.unlink(path.join(UPLOADS_DIR, filename)).catch(() => {});
}

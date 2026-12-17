import type { RowDataPacket } from "mysql2";

export function formatUser(row: RowDataPacket) {
  return {
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    index: row.student_index ?? "",
    year: row.year,
    photo: row.photo_url ? `${process.env.PUBLIC_URL}/uploads/${row.photo_url}` : null,
    role: row.role,
  };
}

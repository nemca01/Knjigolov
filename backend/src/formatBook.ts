import type { RowDataPacket } from "mysql2";

export function formatBook(row: RowDataPacket) {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    subject: row.subject,
    year: row.year,
    condition: row.book_condition,
    price: row.price,
    image: row.image_url ? `${process.env.PUBLIC_URL}/uploads/${row.image_url}` : null,
    status: row.status,
    ownerId: row.owner_id,
    ownerName: `${row.first_name} ${row.last_name}`,
  };
}

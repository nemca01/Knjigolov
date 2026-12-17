import type { RowDataPacket } from "mysql2";

export function formatBook(row: RowDataPacket) {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    subjectId: row.subject_id,
    subject: row.subject_name,
    year: row.year,
    condition: row.book_condition,
    price: row.price,
    image: row.image_url ? `${process.env.PUBLIC_URL}/uploads/${row.image_url}` : null,
    status: row.status,
    ownerId: row.owner_id,
    ownerName: `${row.first_name} ${row.last_name}`,
    ownerRating: row.owner_rating === null ? null : Number(row.owner_rating),
    ownerRatingCount: row.owner_rating_count,
  };
}

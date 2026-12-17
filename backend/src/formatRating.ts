import type { RowDataPacket } from "mysql2";

export function formatRating(row: RowDataPacket) {
  return {
    id: row.id,
    score: row.score,
    comment: row.comment,
    createdAt: row.created_at,
    rater: {
      id: row.rater_id,
      name: `${row.rater_first_name} ${row.rater_last_name}`,
    },
  };
}

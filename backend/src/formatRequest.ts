import type { RowDataPacket } from "mysql2";

export function formatRequest(row: RowDataPacket) {
  const accepted = row.status === "accepted";

  return {
    id: row.id,
    status: row.status,
    message: row.message,
    ratedByRequester: Boolean(row.rated_by_requester),
    ratedByOwner: Boolean(row.rated_by_owner),
    createdAt: row.created_at,
    book: {
      id: row.book_id,
      title: row.book_title,
      image: row.book_image_url ? `${process.env.PUBLIC_URL}/uploads/${row.book_image_url}` : null,
    },
    requester: {
      id: row.requester_id,
      name: `${row.requester_first_name} ${row.requester_last_name}`,
      email: accepted ? row.requester_email : null,
    },
    owner: {
      id: row.owner_id,
      name: `${row.owner_first_name} ${row.owner_last_name}`,
      email: accepted ? row.owner_email : null,
    },
  };
}

import { apiFetch } from "./api";

export type RequestStatus = "pending" | "accepted" | "rejected";

export interface BookRequest {
  id: number;
  status: RequestStatus;
  message: string | null;
  ratedByRequester: boolean;
  ratedByOwner: boolean;
  createdAt: string;
  book: { id: number; title: string; image: string | null };
  requester: { id: number; name: string; email: string | null };
  owner: { id: number; name: string; email: string | null };
}

export const sendRequest = (bookId: number, message: string) =>
  apiFetch<BookRequest>(`/books/${bookId}/requests`, {
    method: "POST",
    body: JSON.stringify({ message }),
  });

export const getReceived = () => apiFetch<BookRequest[]>("/requests/received");
export const getSent = () => apiFetch<BookRequest[]>("/requests/sent");

export const acceptRequest = (id: number) =>
  apiFetch<BookRequest>(`/requests/${id}/accept`, { method: "PUT" });

export const rejectRequest = (id: number) =>
  apiFetch<BookRequest>(`/requests/${id}/reject`, { method: "PUT" });

export const cancelRequest = (id: number) =>
  apiFetch<null>(`/requests/${id}`, { method: "DELETE" });

export const rateRequest = (id: number, score: number, comment: string) =>
  apiFetch<unknown>(`/requests/${id}/rating`, {
    method: "POST",
    body: JSON.stringify({ score, comment }),
  });
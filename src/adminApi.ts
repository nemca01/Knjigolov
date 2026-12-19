import { apiFetch } from "./api";
import type { Subject } from "./booksApi";

export const adminDeleteBook = (id: number) =>
  apiFetch<null>(`/admin/books/${id}`, { method: "DELETE" });

export const addSubject = (name: string, year: number) =>
  apiFetch<Subject>("/admin/subjects", {
    method: "POST",
    body: JSON.stringify({ name, year }),
  });
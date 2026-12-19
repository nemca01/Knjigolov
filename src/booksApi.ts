import { apiFetch } from "./api";
import type { Book } from "./components/BookCard";

export interface Subject {
  id: number;
  name: string;
  year: number;
}

export interface BookInput {
  title: string;
  author: string;
  subjectId: number;
  condition: string;
  price: number | null;
}

export interface BookFilters {
  q?: string;
  year?: string;
  minPrice?: string;
  maxPrice?: string;
}

export function getBooks(filters: BookFilters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value.trim() !== "") params.set(key, value.trim());
  });
  const query = params.toString();
  return apiFetch<Book[]>(`/books${query ? `?${query}` : ""}`);
}

export const getMyBooks = () => apiFetch<Book[]>("/books/mine");
export const getBook = (id: number) => apiFetch<Book>(`/books/${id}`);
export const getSubjects = () => apiFetch<Subject[]>("/subjects");

export const createBook = (data: BookInput) =>
  apiFetch<Book>("/books", { method: "POST", body: JSON.stringify(data) });

export const updateBook = (id: number, data: BookInput) =>
  apiFetch<Book>(`/books/${id}`, { method: "PUT", body: JSON.stringify(data) });

export const deleteBook = (id: number) =>
  apiFetch<null>(`/books/${id}`, { method: "DELETE" });

export function uploadBookImage(id: number, file: File) {
  const formData = new FormData();
  formData.append("image", file);
  return apiFetch<Book>(`/books/${id}/image`, { method: "POST", body: formData });
}

export const removeBookImage = (id: number) =>
  apiFetch<Book>(`/books/${id}/image`, { method: "DELETE" });

export const markBookTaken = (id: number) =>
  apiFetch<Book>(`/books/${id}/taken`, { method: "PUT" });
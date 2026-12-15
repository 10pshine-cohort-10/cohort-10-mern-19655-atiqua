import type { Note } from "../types";
import api from "./client";

type NoteInput = Pick<Note, "title" | "content">
export async function getNotes():Promise<Note[]> {
    const res = await api.get<Note[]>("/api/notes")
    return res.data
}
export async function createNote(data:NoteInput):Promise<Note>{
    const res = await api.post<Note>("/api/notes/create",data)
    return res.data
}
export async function updateNote(id:number, data: NoteInput):Promise<Note>{
    const res = await api.put<Note>(`/api/notes/${id}`, data)
    return res.data
}
export async function deleteNote(id:number):Promise<void> {
     await api.delete(`/api/notes/${id}`)
}
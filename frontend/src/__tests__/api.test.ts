import { createNote, deleteNote, getNotes, updateNote } from "../api/notes";
import api from "../api/client";
import type { Note } from "../types";

jest.mock("../api/client",()=>({
    __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}))
const mockApi = jest.mocked(api)
describe("Notes API",()=>{
    afterEach(()=>{
        jest.clearAllMocks()
    })
    it("ftech notes and return response data",async()=>{
        const mockNotes:Note[]=[
            {
                id: 1,
        user_id: 1,
        title: "Test Note",
        content: "Testing API",
        created_at: "2026-12-19T10:00:00.000Z",
        updated_at: "2026-12-19T10:00:00.000Z",
            }
        ]
        mockApi.get.mockResolvedValue({data : mockNotes})
        const res = await getNotes()
        expect(mockApi.get).toHaveBeenCalledWith("/api/notes")
        expect(res).toEqual(mockNotes)
    })
    it("create a note and return response data",async()=>{
        const mockNote:Note = {
            id: 2,
    user_id: 1,
    title: "New Note",
    content: "Created through API",
    created_at: "2026-12-20T10:00:00.000Z",
    updated_at: "2026-12-20T10:00:00.000Z",
        }
        mockApi.post.mockResolvedValue({data: mockNote})
        const res = await createNote({
            title:"New Note",
            content:"Created through api"
        })
        expect(mockApi.post).toHaveBeenCalledWith("/api/notes/create",{
            title:"New Note",
            content:"Created through api"
        })
        expect(res).toEqual(mockNote)
    })
    it("updated a note and return response data",async()=>{
        const mockNote:Note = {
    id: 1,
    user_id: 1,
    title: "Updated Note",
    content: "Updated content",
    created_at: "2026-12-19T10:00:00.000Z",
    updated_at: "2026-12-20T10:00:00.000Z",
  };
  mockApi.put.mockResolvedValue({data: mockNote})
  const res = await updateNote(1,{
    title:"Updated Note",
    content:"Updated content"
  })
  expect(mockApi.put).toHaveBeenCalledWith("/api/notes/1",{
    title:"Updated Note",
    content:"Updated content",
  })
  expect(res).toEqual(mockNote)
    })
    it("delete note",async()=>{
        mockApi.delete.mockResolvedValue({data: undefined})
        await deleteNote(1)
        expect(mockApi.delete).toHaveBeenCalledWith("/api/notes/1")
    })
})
import {render, screen, fireEvent} from "@testing-library/react"
import { MemoryRouter,Routes,Route } from "react-router-dom"
import Dashboard from "../pages/Dashboard"
import useAuth from "../context/useAuth"
import { getNotes } from "../api/notes"
import type { Note } from "../types"

jest.mock("../context/useAuth",()=>({
    __esModule: true,
  default: jest.fn(),
}))
jest.mock("../api/notes",()=>({
    getNotes: jest.fn()
}))
const mockedUseAuth = jest.mocked(useAuth)
const mockedGetNotes = jest.mocked(getNotes)

const mockLogout = jest.fn()
const mockNotes: Note[] = [
    {
        id: 1,
        user_id: 1,
        title: "My First Note",
        content:"This is my first test note.",
        created_at:"2026-12-18T10:00:00.000Z",
        updated_at:"2026-12-18T10:00:00.000Z"
    },
    {
        id: 2,
        user_id: 1,
        title: "Empty Note",
        content:"",
        created_at:"2026-12-18T10:00:00.000Z",
        updated_at:"2026-12-18T10:00:00.000Z"
    }
]

const renderDashboard = ()=>{
    return render(
        <MemoryRouter initialEntries={["/dashboard"]}>
            <Routes>
                <Route path="/dashboard" element={<Dashboard />}/>
                <Route path="/login" element={<h1>Login Page</h1>}/>
            </Routes>
        </MemoryRouter>
    )
}
describe("Dashboard",()=>{
    beforeEach(()=>{
        jest.resetAllMocks()
        mockedUseAuth.mockReturnValue({
            user:{
                id: 1,
                name:"Atiqua",
                email:"moyeon2109@gmail.com"
            },
            loading: false,
            loginUser: jest.fn(),
            signupUser: jest.fn(),
            logout:mockLogout,
        })
    })
    it("show loading message while notes being fetched",()=>{
        mockedGetNotes.mockImplementation(()=> new Promise<Note[]>(()=>{}))
        renderDashboard()
        expect(screen.getByText("Loading...")).toBeInTheDocument()
    })
    it("display user's name in welcome heading",async ()=>{
     mockedGetNotes.mockResolvedValue([])
     renderDashboard()
     expect(await screen.findByRole("heading",{
        name: /welcome back.*atiqua/i
     })).toBeInTheDocument()
    })
    it("display notes when fetching is successful", async()=>{
        mockedGetNotes.mockResolvedValue(mockNotes)
        renderDashboard()
        expect(await screen.findByText("My First Note")).toBeInTheDocument()
        expect(screen.getByText("This is my first test note.")).toBeInTheDocument()
    })
    it("display no content when note has empty content",async()=>{
        mockedGetNotes.mockResolvedValue(mockNotes)
        renderDashboard()
        expect(await screen.findByText("No content")).toBeInTheDocument()
    })
    it("displays empty state when there are no note",async()=>{
        mockedGetNotes.mockResolvedValue([])
        renderDashboard()
        expect(await screen.findByText("No notes yet!")).toBeInTheDocument()
        expect(screen.getByText("Your notes will appear here once you create one.")).toBeInTheDocument()
    })
    it("display an error message when fetching note fails",async()=>{
        mockedGetNotes.mockRejectedValue(new Error("API error"))
        renderDashboard()
        expect(await screen.findByText("Unable to load your notes. Please try again.")).toBeInTheDocument()
    })
    it("log out and redirect to login when logout is called",async()=>{
        mockedGetNotes.mockResolvedValue([])
        renderDashboard()
        fireEvent.click(screen.getByRole("button",{name:"Logout"}))
        expect(mockLogout).toHaveBeenCalledTimes(1)
        expect(await screen.findByRole("heading",{name:"Login Page"})).toBeInTheDocument()
    })
})
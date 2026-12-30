import {render,screen} from "@testing-library/react"
import { MemoryRouter, Routes, Route } from "react-router-dom"
import ProtectedRoute from "../components/ProtectedRoute"
import useAuth from "../context/useAuth"

jest.mock("../context/useAuth",()=>({
    __esModule: true,
    default: jest.fn(),
}))
const mockedUseAuth = jest.mocked(useAuth)
describe("ProtectedRoute",()=>{
    afterEach(()=>{
        jest.clearAllMocks()
    })
    it("show loader while authentication is loading",()=>{
        mockedUseAuth.mockReturnValue({
            user: null,
            loading:true,
            loginUser: jest.fn(),
            signupUser: jest.fn(),
            logout: jest.fn(),
        })
        render(
            <MemoryRouter>
                <ProtectedRoute />
            </MemoryRouter>
        )
        expect(screen.getByText("Loading...")).toBeInTheDocument()
    })
    it("redirects unauthenticated users to login",()=>{
        mockedUseAuth.mockReturnValue({
            user: null,
            loading: false,
            loginUser: jest.fn(),
            signupUser: jest.fn(),
            logout: jest.fn(),
        })
        render(
            <MemoryRouter initialEntries={["/dashboard"]}>
             <Routes>
                <Route element={<ProtectedRoute/>}>
                  <Route path="/dashboard" element={<h1>Dashboard</h1>}/>
                </Route>
                <Route path="/login" element={<h1>Login Page</h1>} />
             </Routes>
            </MemoryRouter>
        )
        expect(screen.getByText("Login Page")).toBeInTheDocument()
    })
    it("shows protected content when user is authenticated",()=>{
        mockedUseAuth.mockReturnValue({
            user: {id:1, name:"Test User", email: "test@gmail.com"},
            loading: false,
            loginUser: jest.fn(),
        signupUser: jest.fn(),
        logout: jest.fn(),
        })
        render(
            <MemoryRouter initialEntries={["/dashboard"]}>
                <Routes>
                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<h1>Dashboard</h1>}/>
                    </Route>
                    <Route path="/login" element={<h1>Login Page</h1>}/>
                </Routes>
            </MemoryRouter>
        )
        expect(screen.getByText("Dashboard")).toBeInTheDocument()
    })
})
import {render, screen, fireEvent, waitFor} from "@testing-library/react"
import { MemoryRouter,Routes,Route } from "react-router-dom"
import Login from "../pages/Login"
import useAuth from "../context/useAuth"

jest.mock("../context/useAuth",()=>({
    __esModule: true,
  default: jest.fn(),
}))

const mockingLoginUser = jest.fn()
const mockedUseAuth = jest.mocked(useAuth)

const renderLogin = ()=>{
    return render(
        <MemoryRouter initialEntries={["/login"]}>
            <Routes>
                <Route path="/login" element={<Login />}/>
                <Route path="/dashboard" element={<h1>Dashboard Page</h1>} />
                <Route />
            </Routes>
        </MemoryRouter>
    )
}
beforeEach(()=>{
    jest.resetAllMocks()
    mockedUseAuth.mockReturnValue({
        user: null,
    loading: false,
    loginUser: mockingLoginUser,
    signupUser: jest.fn(),
    logout: jest.fn(),
    })
})
describe("Login Page",()=>{
    it("renders the login form correctly",()=>{
        renderLogin()
        expect(screen.getByRole("heading",{name: "Welcome Back"})).toBeInTheDocument()
        expect(screen.getByLabelText("Email address")).toBeInTheDocument()
        expect(screen.getByLabelText("Password")).toBeInTheDocument()

        expect(screen.getByRole("button",{name:"Sign in"})).toBeInTheDocument()
    })
    it("allows the user to enter email and password",()=>{
        renderLogin()
        fireEvent.change(screen.getByLabelText("Email address"),{
            target:{value :"test@gmail.com"},
        })
         fireEvent.change(screen.getByLabelText("Password"),{
            target:{value :"password123"},
        })
        expect(screen.getByLabelText("Email address")).toHaveValue("test@gmail.com")
        expect(screen.getByLabelText("Password")).toHaveValue("password123")
    })

    it("calls loginUser and navigates to dashboard after successful login",async()=>{
        mockingLoginUser.mockResolvedValueOnce(undefined)
        renderLogin()
        fireEvent.change(screen.getByLabelText("Email address"),{
            target:{value:"test@gmail.com"}
        })
        fireEvent.change(screen.getByLabelText("Password"),{
            target:{value:"password123"}
        })
        fireEvent.click(screen.getByRole("button",{name:"Sign in"}))

        await waitFor(()=>{
            expect(mockingLoginUser).toHaveBeenCalledWith({
                email:"test@gmail.com",
                password:"password123"
            })
        })
        expect(await screen.findByRole("heading",{name:"Dashboard Page"})).toBeInTheDocument()
    })
    it("display an error message when login fails",async()=>{
        mockingLoginUser.mockRejectedValueOnce(new Error ("Invalid credentials"))
        renderLogin()
        fireEvent.change(screen.getByLabelText("Email address"),{
            target:{value:"wrong@gmail.com"},
        })
         fireEvent.change(screen.getByLabelText("Password"),{
            target:{value:"wrongpassword"},
        })
        fireEvent.click(screen.getByRole("button",{name:"Sign in"}))
        expect(await screen.findByRole("alert")).toHaveTextContent("Unable to log in. Please check your email and password")
    })
})
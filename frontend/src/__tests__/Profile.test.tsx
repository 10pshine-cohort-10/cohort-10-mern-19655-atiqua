
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Profile from "../pages/Profile";
import useAuth from "../context/useAuth";

jest.mock("../context/useAuth", () => ({
    __esModule: true,
    default: jest.fn(),
}));

const mockedUseAuth = jest.mocked(useAuth);

const mockLogout = jest.fn();

const renderProfile = () => {
    return render(
        <MemoryRouter initialEntries={["/profile"]}>
            <Routes>
                <Route path="/profile" element={<Profile />} />
                <Route path="/login" element={<h1>Login Page</h1>} />
                <Route path="/dashboard" element={<h1>Dashboard Page</h1>} />
            </Routes>
        </MemoryRouter>
    );
};

describe("Profile", () => {
    beforeEach(() => {
        jest.resetAllMocks();

        mockedUseAuth.mockReturnValue({
            user: {
                id: 1,
                name: "Atiqua",
                email: "moyeon2109@gmail.com",
            },
            loading: false,
            loginUser: jest.fn(),
            signupUser: jest.fn(),
            logout: mockLogout,
        });
    });

    it("displays the user's name and email", () => {
        renderProfile();

        expect(screen.getByRole("heading", {
            name: "My Profile",
        })).toBeInTheDocument();

        expect(screen.getByText("Atiqua")).toBeInTheDocument();
        expect(screen.getByText("moyeon2109@gmail.com")).toBeInTheDocument();
    });

    it("redirects to login when user is not authenticated", () => {
        mockedUseAuth.mockReturnValue({
            user: null,
            loading: false,
            loginUser: jest.fn(),
            signupUser: jest.fn(),
            logout: mockLogout,
        });

        renderProfile();

        expect(screen.getByRole("heading", {
            name: "Login Page",
        })).toBeInTheDocument();
    });

    it("logs out and redirects to login", () => {
        renderProfile();

        fireEvent.click(screen.getByRole("button", {
            name: "Logout",
        }));

        expect(mockLogout).toHaveBeenCalledTimes(1);

        expect(screen.getByRole("heading", {
            name: "Login Page",
        })).toBeInTheDocument();
    });

    it("navigates back to dashboard", () => {
        renderProfile();

        fireEvent.click(screen.getByRole("link", {
            name: /back to dashboard/i,
        }));

        expect(screen.getByRole("heading", {
            name: "Dashboard Page",
        })).toBeInTheDocument();
    });
});

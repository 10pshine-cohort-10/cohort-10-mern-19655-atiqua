import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AuthProvider } from "../context/AuthContext";
import useAuth from "../context/useAuth";
import { getMe, login, signUp } from "../api/auth";
import type { User } from "../types";

jest.mock("../api/auth", () => ({
  getMe: jest.fn(),
  login: jest.fn(),
  signUp: jest.fn(),
}));
jest.mock("../api/client", () => ({
  TOKEN_KEY: "token",
}));

const mockedGetMe = jest.mocked(getMe);
const mockedLogin = jest.mocked(login);
const mockedSignUp = jest.mocked(signUp);

const mockUser: User = {
  id: 1,
  name: "Atiqua",
  email: "moyeon2109@gmail.com",
};
const mockResponse = {
  user: mockUser,
  token: "test-token",
};
const TestConsumer = () => {
  const { user, loading, loginUser, signupUser, logout } = useAuth();
  return (
    <div>
      <p data-testid="loading">{String(loading)}</p>
      <p data-testid="user">{user?.name ?? "No user"}</p>

      <button
        onClick={() =>
          void loginUser({
            email: "moyeon2109@gmail.com",
            password: "password123",
          })
        }
      >
        Login
      </button>

      <button
        onClick={() =>
          void signupUser({
            name: "Atiqua",
            email: "moyeon2109@gmail.com",
            password: "password123",
          })
        }
      >
        Signup
      </button>

      <button onClick={logout}>Logout</button>
    </div>
  );
};
const renderAuthProvider = () => {
  return render(
    <AuthProvider>
      <TestConsumer />
    </AuthProvider>,
  );
};
describe("AuthProvider", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    localStorage.clear();
  });
  it("does not call getMe when no token exist", async () => {
    renderAuthProvider();
    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });
    expect(mockedGetMe).not.toHaveBeenCalled();
    expect(screen.getByTestId("user")).toHaveTextContent("No user");
  });
  it("fetch and set the current user when a token exist", async () => {
    localStorage.setItem("token", "existing-token");
    mockedGetMe.mockResolvedValue(mockUser);
    renderAuthProvider();
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("Atiqua");
    });
    expect(mockedGetMe).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("loading")).toHaveTextContent("false");
  });
  it("handle an invalid token or failed getMe request", async () => {
    localStorage.setItem("token", "invalid-token");
    mockedGetMe.mockRejectedValue(new Error("Unauthorized"));
    renderAuthProvider();
    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });
    expect(screen.getByTestId("user")).toHaveTextContent("No user");
  });
  it("log in user and saves token", async () => {
    mockedLogin.mockResolvedValue(mockResponse);
    renderAuthProvider();
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("Atiqua");
    });
    expect(mockedLogin).toHaveBeenCalledWith({
      email: "moyeon2109@gmail.com",
      password: "password123",
    });
    expect(localStorage.getItem("token")).toBe("test-token");
  });
  it("sign up user and saves the token", async () => {
    mockedSignUp.mockResolvedValue(mockResponse);
    renderAuthProvider();
    fireEvent.click(screen.getByRole("button", { name: "Signup" }));
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("Atiqua");
    });
    expect(mockedSignUp).toHaveBeenCalledWith({
      name: "Atiqua",
      email: "moyeon2109@gmail.com",
      password: "password123",
    });
    expect(localStorage.getItem("token")).toBe("test-token");
  });
  it("log out user and remove token", async () => {
    localStorage.setItem("token", "existing-token");
    mockedGetMe.mockResolvedValue(mockUser);
    renderAuthProvider();
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("Atiqua");
    });
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));
    expect(screen.getByTestId("user")).toHaveTextContent("No user");
    expect(localStorage.getItem("token")).toBeNull();
  });
});
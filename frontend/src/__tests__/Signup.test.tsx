import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Signup from "../pages/Signup";
import useAuth from "../context/useAuth";

jest.mock("../context/useAuth", () => ({
  __esModule: true,
  default: jest.fn(),
}));
const mockingSignupUser = jest.fn();
const mockedUseAuth = jest.mocked(useAuth);
const renedrSignup = () => {
  return render(
    <MemoryRouter initialEntries={["/signup"]}>
      <Routes>
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<h1>Dashboard</h1>} />
      </Routes>
    </MemoryRouter>,
  );
};
beforeEach(() => {
  jest.resetAllMocks();
  mockedUseAuth.mockReturnValue({
    user: null,
    loading: false,
    loginUser: jest.fn(),
    signupUser: mockingSignupUser,
    logout: jest.fn(),
  });
});
describe("Signup page", () => {
  it("renders signup form correctly", () => {
    renedrSignup();
    expect(
      screen.getByRole("heading", { name: "Create an Account" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email address")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Create account" }),
    ).toBeInTheDocument();
  });
  it("allows user to enter signup details", () => {
    renedrSignup();
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "test@gmail.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "password123" },
    });
    expect(screen.getByLabelText("Full name")).toHaveValue("Test User");
    expect(screen.getByLabelText("Email address")).toHaveValue(
      "test@gmail.com",
    );
    expect(screen.getByLabelText("Password")).toHaveValue("password123");
    expect(screen.getByLabelText("Confirm password")).toHaveValue(
      "password123",
    );
  });
  it("display an error when password dont match", async () => {
    renedrSignup();
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "test@gmail.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "differentpassword" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Passwords do not match.",
    );

    expect(mockingSignupUser).not.toHaveBeenCalled();
  });
  it("calls signupUser and navigates to dashboard after successful signup", async () => {
    mockingSignupUser.mockResolvedValueOnce(undefined);
    renedrSignup();
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "test@gmail.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => {
      expect(mockingSignupUser).toHaveBeenCalledWith({
        name: "Test User",
        email: "test@gmail.com",
        password: "password123",
      });
    });
    expect(
      await screen.findByRole("heading", { name: "Dashboard" }),
    ).toBeInTheDocument();
  });
  it("display error when signup fails", async () => {
    mockingSignupUser.mockRejectedValueOnce(new Error("Signup failed"));
    renedrSignup();
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Test User" },
    });

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "test@gmail.com" },
    });

    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });

    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Something went wrong. Please try again.",
    );
  });
});

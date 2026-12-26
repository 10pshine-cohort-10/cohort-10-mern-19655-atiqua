import { signUp, login, getMe } from "../api/auth";
import api from "../api/client";
import axios from "axios";
import type { User, AuthResponse } from "../types";

jest.mock("../api/client", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));
const mockApi = jest.mocked(api);
describe("Authentication API", () => {
  const mockUser: User = {
    id: 1,
    name: "Test User",
    email: "test@example.com",
  };
  const mockAuthRes: AuthResponse = {
    user: mockUser,
    token: "test-token",
  };
  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });
  it("signup a user and return response data", async () => {
    mockApi.post.mockResolvedValue({ data: mockAuthRes });
    const res = await signUp({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    });
    expect(mockApi.post).toHaveBeenCalledWith("/api/auth/signup", {
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    });
    expect(res).toEqual(mockAuthRes);
  });
  it("rethrow axios error during signup", async () => {
    const err = new Error("Network Error");
    jest.spyOn(axios, "isAxiosError").mockReturnValue(true);
    mockApi.post.mockRejectedValue(err);
    await expect(
      signUp({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      }),
    ).rejects.toBe(err);
  });
  it("login user and return response data", async () => {
    mockApi.post.mockResolvedValue({ data: mockAuthRes });
    const res = await login({
      email: "test@example.com",
      password: "password123",
    });
    expect(mockApi.post).toHaveBeenCalledWith("/api/auth/login", {
      email: "test@example.com",
      password: "password123",
    });
    expect(res).toEqual(mockAuthRes);
  });
  it("throws generic error for an unexpected login error", async () => {
    jest.spyOn(axios, "isAxiosError").mockReturnValue(false);
    mockApi.post.mockRejectedValue(new Error("Unexpected error"));
    await expect(
      login({
        email: "test@example.com",
        password: "password123",
      }),
    ).rejects.toThrow("An unexpected authentication error occurred.");
  });
  it("gets the current user and returns response data", async () => {
    mockApi.get.mockResolvedValue({ data: mockUser });
    const res = await getMe();
    expect(mockApi.get).toHaveBeenCalledWith("/api/auth/me");
    expect(res).toEqual(mockUser);
  });
  it("throws generic error when fetching a current user fail unexpectedly", async () => {
    jest.spyOn(axios, "isAxiosError").mockReturnValue(false);
    mockApi.get.mockRejectedValue(new Error("Unexpected error"));
    await expect(getMe()).rejects.toThrow(
      "An unexpected authentication error occurred.",
    );
  });
});
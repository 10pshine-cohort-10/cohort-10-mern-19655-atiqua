import type { AuthResponse, User, LoginInput, SignUpInput } from "../types";
import api from "./client";
import axios from 'axios'

function handleError(error:unknown): never {
        if(axios.isAxiosError(error)){
                throw error
        }
        throw new Error("An unexpected authentication error occurred.")
}

export async function signUp({
  name,
  email,
  password,
}: SignUpInput): Promise<AuthResponse> {
  try {
    const response = await api.post<AuthResponse>("/api/auth/signup", {
      name,
      email,
      password,
    });
    return response.data;
  } catch (error) {
    handleError(error)
  }
}

export async function login({
  email,
  password,
}: LoginInput): Promise<AuthResponse> {
  try {
    const response = await api.post<AuthResponse>("/api/auth/login", {
      email,
      password,
    });
    return response.data;
  } catch (error) {
    handleError(error)
  }
}
export async function getMe(): Promise<User> {
  try {
    const response = await api.get<User>("/api/auth/me");
    return response.data;
  } catch (error) {
    handleError(error)
  }
}

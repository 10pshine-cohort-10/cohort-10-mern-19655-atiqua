import {  useEffect, useState, type ReactElement, type ReactNode } from "react";
import { getMe, login, signUp } from "../api/auth";
import type { User, LoginInput, SignUpInput } from "../types";
import { TOKEN_KEY } from "../api/client";
import { AuthContext } from "./authContext";


interface AuthProviderProps {
  children: ReactNode;
}
export function AuthProvider({ children }: AuthProviderProps):ReactElement {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let isMounted = true;
    const checkAuth = async (): Promise<void> => {
      try {
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) {
          return;
        }
        const currentUser = await getMe();
        if (isMounted) setUser(currentUser);
      } catch {
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    void checkAuth();
    return () => {
      isMounted = false;
    };
  }, []);
  const loginUser = async (credentials: LoginInput): Promise<void> => {
    try{
    const response = await login(credentials);
    localStorage.setItem(TOKEN_KEY, response.token);
    setUser(response.user);
  } catch(error){
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
    throw error
  }
  };
  const signupUser = async (credentials: SignUpInput): Promise<void> => {
    try{
    const response = await signUp(credentials);
    localStorage.setItem(TOKEN_KEY, response.token);
    setUser(response.user);
    } catch(error){
      localStorage.removeItem(TOKEN_KEY)
      setUser(null)
      throw error
    }
  };
  const logout = (): void => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };
  return (
    <AuthContext.Provider
      value={{ user, loading, loginUser, signupUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

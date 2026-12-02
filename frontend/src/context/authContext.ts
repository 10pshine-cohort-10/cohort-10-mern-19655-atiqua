import type { User, LoginInput, SignUpInput } from "../types";
import { createContext} from 'react'
export interface AuthContextVal {
  user: User | null;
  loading: boolean;
  loginUser: (credentials: LoginInput) => Promise<void>;
  signupUser: (credentials: SignUpInput) => Promise<void>;
  logout: () => void;
}
export const AuthContext = createContext<AuthContextVal | undefined>(undefined);
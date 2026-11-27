import type { AuthResponse, User,  LoginInput,  SignUpInput } from "../types";
import api from "./client";

export async function signUp({name, email, password}:SignUpInput): Promise<AuthResponse>{
   
        const response = await api.post<AuthResponse>('/api/auth/signup',{
            name, email,password
        })
        return response.data
    
}

export async function login({email, password}:LoginInput):Promise<AuthResponse>{
   
        const response = await api.post<AuthResponse>('/api/auth/login',{
            email,password
        })
        return response.data
   
}
export async function getMe():Promise<User>{
   
        const response = await api.get<User>('/api/auth/me')
        return response.data
 
}
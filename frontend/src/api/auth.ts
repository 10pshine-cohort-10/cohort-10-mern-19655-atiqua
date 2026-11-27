import type { AuthResponse, User,  loginUser,  signUpUser } from "../types";
import api from "./client";

export async function signUp({name, email, password}:signUpUser): Promise<AuthResponse>{
   
        const response = await api.post<AuthResponse>('/api/auth/signup',{
            name, email,password
        })
        return response.data
    
}

export async function login({email, password}:loginUser):Promise<AuthResponse>{
   
        const response = await api.post<AuthResponse>('/api/auth/login',{
            email,password
        })
        return response.data
   
}
export async function getMe():Promise<User>{
   
        const response = await api.get<User>('/api/auth/me')
        return response.data
 
}
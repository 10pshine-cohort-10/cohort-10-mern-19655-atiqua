export interface SignUpInput{
    name: string;
    email: string;
    password: string;
}
export interface LoginInput{
    email: string;
    password: string;
}

export interface User{
   id: number;
   name: string;
   email: string;   
}

export interface Note{
    id: number;
    user_id: number;
    title: string;
    content:string;
    created_at: string;
    updated_at: string;
}

export interface NoteInput{
    title: string;
    content: string;
}

export interface AuthResponse{
    user: User;
    token: string;    
}
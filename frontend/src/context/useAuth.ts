import { useContext } from "react";
import { AuthContext, type AuthContextVal } from "./auth-Context";

export default function useAuth():AuthContextVal{
    const context = useContext(AuthContext)
    if(!context){
        throw new Error('useAuth must be used in auth provider')
    }
    return context
}
import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers:{
        'Cache-control': 'no-cache',
    }
})
export const TOKEN_KEY = 'token'
api.interceptors.request.use((config)=>{
    const token = localStorage.getItem(TOKEN_KEY)
    if(token){
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})
api.interceptors.response.use(
    (response)=>response,
    (error:unknown)=>{
        if(axios.isAxiosError(error)){
         const isAuthRoute = error.config?.url?.includes('/api/auth/login') || error.config?.url?.includes('/api/auth/signup')
          if(error.response?.status === 401 && !isAuthRoute){
            localStorage.removeItem(TOKEN_KEY)
            window.location.href = '/login'
        }
        }     
       
        return Promise.reject(error) 
    }
)
export default api
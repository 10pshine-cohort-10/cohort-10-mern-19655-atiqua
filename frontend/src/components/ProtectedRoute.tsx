import useAuth from '../context/useAuth'
import { Navigate, Outlet } from 'react-router-dom'
import Loader from './Loader'

const ProtectedRoute = () => {
    const {user,loading} = useAuth()
    if(loading){
        return <Loader />
    }
    if(!user){
        return <Navigate to="/login" replace/>
    }
  return <Outlet />
}

export default ProtectedRoute
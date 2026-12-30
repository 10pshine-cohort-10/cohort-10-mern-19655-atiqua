import type { ReactElement } from 'react'
import useAuth from '../context/useAuth'
import { useNavigate,Navigate,Link } from 'react-router-dom'

const Profile = ():ReactElement => {
    const {user, logout} = useAuth()
    const navigate = useNavigate()

    const handleLogout = ():void =>{
        logout()
        navigate("/login", {replace: true})
    }

    if(!user){
        return <Navigate to="/login" replace />
    }
  return (
    <div className='min-h-screen bg-stone-50 px-4 py-10'>
     <div className='mx-auto max-w-2xl'>
      <div className='mb-8 flex items-center justify-between'>
        <h1 className='text-2xl font-semibold text-stone-800'>
            My Profile 
        </h1>
        <button type="button" onClick={handleLogout} className='rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100'>
            Logout
        </button>
     </div>

     <div className='rounded-xl border border-stone-200 bg-white p-6 shadow-sm'>
        <h2 className='mb-6 text-lg font-semibold text-stone-800'>Account Info</h2>

        <div className='space-y-5'>
         <div>
            <p className='text-sm text-stone-500'>Name</p>
            <p className='mt-1 font-medium text-stone-800'>{user.name}</p>
         </div>
         <div>
            <p className='text-sm text-stone-500'>Email</p>
            <p className='mt-1 font-medium text-stone-800'>{user.email}</p>
         </div>
        </div>
     </div>
     <Link to="/dashboard" className="mt-6 inline-block text-sm font-medium text-indigo-600 transition hover:text-indigo-700">
       ← Back to Dashboard
     </Link>  
     </div>
    </div>
  )
}

export default Profile
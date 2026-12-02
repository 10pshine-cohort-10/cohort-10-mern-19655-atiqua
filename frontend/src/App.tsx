import { Routes,Route, Navigate, BrowserRouter } from "react-router-dom"
import useAuth from "./context/useAuth"
import Login from "./pages/Login"
import Signup from "./pages/Signup"
import ProtectedRoute from "./components/ProtectedRoute"
import Dashboard from "./pages/Dashboard"
import Loader from "./components/Loader"

function AppRoutes(){
  const {user, loading} = useAuth()
  if(loading){
    return <Loader />
  }
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />}/>
      <Route path="/signup" element={user ? <Navigate to="/dashboard" replace/> : <Signup/>}/>

      <Route element={<ProtectedRoute/>}>
       <Route path="/dashboard" element={<Dashboard/>}/>
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace/>} />
    </Routes>
  )
}


function App() {
  return (
   <BrowserRouter>
   <AppRoutes />
   </BrowserRouter>
  )
}

export default App

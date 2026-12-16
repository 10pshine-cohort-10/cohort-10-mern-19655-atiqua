import { Routes,Route, Navigate, BrowserRouter, useParams } from "react-router-dom"
import useAuth from "./context/useAuth"
import Login from "./pages/Login"
import Signup from "./pages/Signup"
import ProtectedRoute from "./components/ProtectedRoute"
import Dashboard from "./pages/Dashboard"
import Loader from "./components/Loader"
import NoteEditor from "./pages/NoteEditor"
import type { ReactElement } from "react"

function EditNoteRoute():ReactElement{
  const {id} = useParams<{id: string}>()
  return <NoteEditor key={id} />
}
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
       <Route path="/notes/new" element={<NoteEditor key="new"/>}/>
       <Route path="/notes/:id/edit" element={<EditNoteRoute/>}/>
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

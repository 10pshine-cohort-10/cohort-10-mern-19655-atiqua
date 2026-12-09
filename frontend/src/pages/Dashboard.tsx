import { useEffect, useState, type ReactElement } from "react"
import type { Note } from "../types"
import useAuth from "../context/useAuth"
import { Link, useNavigate } from "react-router-dom"
import { getNotes } from "../api/notes"
import  DOMPurify  from "dompurify"
import Loader from "../components/Loader"

function formatDate(date:string): string{
  const parseDate = new Date(date)

  if(Number.isNaN(parseDate.getTime())){
    return "Date unavailable"
  }
  return parseDate.toLocaleDateString(undefined, {
    day:"numeric",
    month:"short",
    year:"numeric"
  })
}

function getSafePreview(html:string): string{
  const sanitized = DOMPurify.sanitize(html,{
    ALLOWED_TAGS: ["p","strong","em","ul","ol","li","br"],
    ALLOWED_ATTR: [],
  })
  const doc = new DOMParser().parseFromString(sanitized,"text/html")
  if(!doc.body.textContent?.trim()){
    return "NO content"
  }
  return sanitized
}

const Dashboard = ():ReactElement => {
  const [notes,setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const {user, logout} = useAuth()
  const navigate = useNavigate()

  useEffect(()=>{
   let isMounted = true
   const fetchNotes = async (): Promise<void>=>{
    try{
     const data = await getNotes()
     if(isMounted){
      setNotes(data)
     }
    }catch{
    if(isMounted){
      setError("Unable to load your notes. Please try again.")
    }
    } finally{
      if(isMounted){
        setLoading(false)
      }
    }
   }
   void fetchNotes()
   return ()=>{
    isMounted = false
   }
  },[])
  const handleLogout = (): void => {
    logout()
    navigate("/login", {replace: true})
  }
  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
       <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <h1 className="text-xl font-semibold tracking-tight text-stone-900">
        Notes  
        </h1>
        <div className="flex items-center gap-5">
          <Link to="/profile" className="text-sm font-medium text-stone-600 transition hover:text-indigo-600">
          Profile
         </Link>
        <button onClick={handleLogout} className="rounded-lg cursor-pointer px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900">
          Logout
        </button>           
         </div>
       </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
       <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-stone-900">
            Welcome Back{user?.name ? `, ${user.name}` : ""}
          </h2>
          <p className="mt-2 text-sm text-stone-500">
            Keep your thoughts and ideas organized.
          </p>
        </div>
        <div className="flex items-center gap-3">
         <Link to="/notes/new" className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700">
          + New Note
         </Link>
         
        </div>
       </div>
       {loading && <Loader/>}
       {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
       )}
       {!loading && !error && notes.length === 0 && (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
        <h3 className="text-lg font-medium text-stone-800">
          No notes yet!
        </h3>
        <p className="mt-2 text-sm text-stone-500">
          Your notes will appear here once you create one.
        </p>
        </div>
       )}
       {!loading && !error && notes.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
         {notes.map((note)=>(
          <Link key={note.id} to={`/notes/${note.id}/edit`} className="block rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
           <h3 className="truncate text-base font-semibold text-stone-900">
            {note.title}
           </h3>
           <div className="mt-3 line-clamp-3 text-sm leading-6 text-stone-600 [&_strong]:font-bold [&_em]:italic [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5"
            dangerouslySetInnerHTML ={{
              __html: getSafePreview(note.content),
              }}
           />
           <div className="mt-5 border-t border-stone-100 pt-3 ">
            <p className="text-xs text-stone-400">
              Updated {formatDate(note.updated_at)}
            </p>
           </div>
          </Link>
         ))}
        </div>
       )}
      </main>
    </div>
  )
}

export default Dashboard
import type { Request, Response, NextFunction } from "express";
import ApiError from "../utils/ApiError.js";
import * as noteService from '../services/note.service.js'

interface NoteBody {
    title ?: unknown;
    content ?: unknown;
}
const readNotes = (body:NoteBody | undefined):{title:string; content: string}=>{
  const title = typeof body?.title === 'string' ? body.title.trim() : ''
  if(!title){
    throw new ApiError(400, 'Title required')
  }
  if (title.length > 255){
    throw new ApiError(400, 'Title no longer than 255 characters') 
  }
  const txt = body?.content
  if(txt !== undefined && typeof txt !== 'string'){
    throw new ApiError(400,'Content must be text')
  }
  return {title, content: txt ?? ''}
}
const requireUserId = (userId: number | undefined): number =>{
    if(userId === undefined){
        throw new ApiError(401, 'Authentication required')
    }
    return userId
}
const maxId = 2147483647
const parseId = (val:string): number =>{
  const id = Number(val)
  if(!Number.isInteger(id) || id<=0 || id > maxId){
    throw new ApiError(400, 'Invalid Note id')
  }
  return id
}
export const getAll = async(req: Request, res: Response, next: NextFunction):Promise<void>=>{
  try{
    const userId = requireUserId(req.user?.id)
    res.json(await noteService.allNotes(userId))

  } catch(err){
    next(err)
  }
}
export const getById = async(req:Request<{id: string}>, res:Response, next:NextFunction):Promise<void> => {
    try{
     const userId = requireUserId(req.user?.id)
     const id = parseId(req.params.id)
     res.json(await noteService.getNote(id, userId))
    } catch(err){
     next(err)
    }
}    
export const createNote = async (
  req: Request<Record<string, string>,unknown, NoteBody>,
  res: Response,
  next:NextFunction
): Promise<void> => {
  try{
    const userId = requireUserId(req.user?.id)
    const {title, content} = readNotes(req.body)
    res.status(201).json(await noteService.addNote(userId, title, content))
  } catch (err){
    next(err)
  }
}
export const updateNote = async (
  req: Request<{id:string},unknown, NoteBody> ,
  res: Response,
  next:NextFunction
): Promise<void> => {
  try{
    const userId = requireUserId(req.user?.id)
    const id = parseId(req.params.id)
    const {title, content} = readNotes(req.body)
    res.status(200).json(await noteService.editNote(id,userId, title, content))
  } catch (err){
    next(err)
  }
}
export const delNote = async (
  req: Request<{id: string}>,
  res: Response,
  next:NextFunction
): Promise<void> => {
  try{
    const userId = requireUserId(req.user?.id)
    const id = parseId(req.params.id)
    await noteService.removeNote(id, userId)
    res.status(204).send()
  } catch (err){
    next(err)
  }
}
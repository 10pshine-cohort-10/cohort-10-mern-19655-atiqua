import type { Request, Response, NextFunction } from "express";
import ApiError from "../utils/ApiError.js";
import type { Note } from "../repositories/note.respository.js";
import * as noteService from '../services/note.service.js'

interface NoteBody {
    title?: unknown;
    content?: unknown;
}

const requireUserId = (userId: number | undefined): number =>{
    if(userId === undefined){
        throw new ApiError(401, 'Auth required')
    }
    return userId
}
export const getAll = async(req: Request, res: Response, next: NextFunction)=>{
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
     const id = Number(req.params.id)
     res.json(await noteService.getNote(id, userId))
    } catch(err){
     next(err)
    }
}    
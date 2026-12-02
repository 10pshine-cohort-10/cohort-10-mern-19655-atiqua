import ApiError from "../utils/ApiError.js";
import * as noteRespository from '../repositories/note.respository.js'
import logger from "../utils/logger.js";
import type { Note } from "../repositories/note.respository.js";
export const allNotes = async(userId: number): Promise<Note[]> =>{
    try{
        return await noteRespository.findNotesUser(userId)
    }catch(err){
        if(!(err instanceof ApiError )){
            logger.error({err}, 'Fetching notes failed')
        }
        throw err 
    }
}
export const getNote = async(id:number, userId: number):Promise<Note> => {
    try{
        const note = await noteRespository.findNotesId(id,userId)
        if(!note){
            throw new ApiError(404, 'Note not found!')
        }
        return note
    }catch(err){
        if(!(err instanceof ApiError )){
            logger.error({err}, 'Getting note failed')
        }
        throw err 
    }
}
export const addNote = async(userId: number, title: string, content:string):Promise<Note> => {
    try{
        return await noteRespository.createNote(userId, title, content)
    } catch(err){
         if(!(err instanceof ApiError )){
            logger.error({err}, 'Creating note failed')
        }
        throw err 
    }
}
export const editNote = async(id:number, userId:number, title: string, content: string):Promise<Note>=>{
    try{
        const note = await noteRespository.updateNote(id, userId, title, content)
        if(!note){
            throw new ApiError(404, 'Note not found')
        }
        return note
    } catch(err){
         if(!(err instanceof ApiError )){
            logger.error({err}, 'Editing note failed')
        }
        throw err 
    }
}
export const removeNote = async(id: number, userId: number):Promise<void>=>{
    try{
        const del = await noteRespository.delNote(id, userId)
        if(!del){
            throw new ApiError(404, 'Note not found')
        }
    } catch(err){
       if(!(err instanceof ApiError )){
            logger.error({err}, 'Deleting failed')
        }
        throw err 
    }
}
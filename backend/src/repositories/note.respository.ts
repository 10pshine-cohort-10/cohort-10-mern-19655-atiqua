import { pool } from "../config/db.js";
import logger from "../utils/logger.js";

export interface Note{
    id: number;
    user_id: number;
    title: string;
    content: string;
    created_at: Date;
    updated_at: Date; 
}

export const findNotesUser = async (userId: number): Promise<Note[]> =>{
    try{
        const res = await pool.query<Note>(
            `SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE user_id = $1 ORDER BY updated_at DESC`,
            [userId]
        )
        return res.rows
    }catch(err){
        logger.error({err}, 'Failed to get notes')
        throw err
    }
} 
export const findNotesId = async(id: number, userId: number):Promise<Note | null> =>{
    try{
        const res = await pool.query<Note>(
            `SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE id = $1 AND user_id = $2`,
            [id,userId]
        )
        return res.rows[0] ?? null
    } catch (err){
        logger.error({err}, 'Failed to find note')
        throw err
    }
}

export const createNote = async(userId: number, title: string, content: string):Promise<Note> =>{
    try{
        const res = await pool.query<Note>(
            `INSERT INTO notes ( user_id, title, content) VALUES ($1, $2, $3) RETURNING id, user_id, title, content, created_at, updated_at`,
            [userId, title, content]
        )
        return res.rows[0] as Note
    } catch (err){
        logger.error({err}, 'Failed to create')
        throw err
    }
}
export const updateNote = async(id: number, userId: number, title: string, content: string):Promise<Note | null> =>{
    try{
        const res = await pool.query<Note>(      
            `UPDATE notes SET title = $1, content = $2, updated_at = NOW() WHERE id = $3 AND user_id = $4 RETURNING  id, user_id, title, content, created_at, updated_at`,
            [title, content,id,userId, ]
        )
        return res.rows[0] ?? null
    } catch (err){
        logger.error({err}, 'Failed to update')
        throw err
    }
}
export const delNote = async(id: number, userId: number):Promise<boolean> =>{
    try{
        const res = await pool.query(
            `DELETE FROM notes WHERE id = $1 AND user_id = $2`,
            [id,userId]
        )
        return (res.rowCount ?? 0) > 0
    } catch (err){
        logger.error({err}, 'Failed to delete')
        throw err
    }
}
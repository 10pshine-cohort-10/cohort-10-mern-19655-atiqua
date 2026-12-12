import {describe,it,afterEach} from "mocha"
import { expect } from "chai"
import sinon from "sinon"
import { pool } from "../src/config/db.js"
import ApiError from "../src/utils/ApiError.js"
import { addNote, editNote, getNote, removeNote } from "../src/services/note.service.js"
import { title } from "node:process"

afterEach(()=>{sinon.restore()})

const fakeNote = {
    id: 1,
    user_id: 1,
    title: "Test Note",
    content: "Test here",
    created_at: new Date(),
    updated_at: new Date()
}
describe("Note servuce - addNote",()=>{
    it("created and return note",async()=>{
        sinon.stub(pool,"query").resolves({
            rows:[fakeNote],
            rowCount: 1,
        }as any)
        const res = await addNote(
            1,
            "Test Note",
            "Test here"
        )
        expect(res).to.deep.equal(fakeNote)
    })
})
describe("Note Service - getNote",()=>{
    it("returns a note when it exists",async()=>{
        sinon.stub(pool,"query").resolves({
            rows:[fakeNote],
            rowCount: 1
        }as any)
        const res = await getNote(1,1)
    })
    it("throws 404 when note does not belong to user",async()=>{
        sinon.stub(pool,"query").resolves({
            rows:[],
            rowCount:0
        }as any)
        try{
            await getNote(1,2)
            throw new Error("expected note search failed")
        }catch(err){
            expect(err).to.instanceOf(ApiError)
            expect((err as ApiError).statusCode).to.equal(404)
        }
    })
})
describe("Note Service - editNote",()=>{
    it("updates and returns a note", async()=>{
        const updateNote ={
            ...fakeNote,
            title:"Update note",
            content: "updtaed content"
        }
        sinon.stub(pool,"query").resolves({
            rows:[updateNote],
            rowCount: 1
        }as any)
        const res =await editNote(1,1,"Update Note","Updated content")
        expect(res).to.deep.equal(updateNote)
    })
    it("throws 404 when udating a missing note",async()=>{
        sinon.stub(pool,"query").resolves({
            rows:[],
            rowCount:0
        }as any)
        try{
            await editNote(99,1,"Update Note","Updated content")
            throw new Error("expected update to fail")
        }catch(err){
            expect(err).to.instanceOf(ApiError)
            expect((err as ApiError).statusCode).to.equal(404)
        }
    })
})
describe("Note service - DelNote",()=>{
    it("deletes an existing note",async()=>{
        sinon.stub(pool,"query").resolves({
            rows:[],
            rowCount:1
        }as any)
        const res = await removeNote(1,1)
        expect(res).to.equal(undefined) 
    })
    it("throws 404 when deleting a missing note", async()=>{
        sinon.stub(pool,"query").resolves({
            rows:[],
            rowCount:0
        }as any)
        try{
            await removeNote(99,1)
            throw new Error("expected delete to fai")
        }catch(err){
            expect(err).to.instanceOf(ApiError)
            expect((err as ApiError).statusCode).to.equal(404)
        }
    })
})
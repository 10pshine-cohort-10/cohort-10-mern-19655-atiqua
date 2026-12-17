import { describe, it, afterEach } from "mocha";
import { expect } from "chai";
import sinon from "sinon";
import { getById, createNote, updateNote } from "../src/controllers/note.controller.js";
import ApiError from "../src/utils/ApiError.js";
import { pool } from "../src/config/db.js";
import type { QueryResult, QueryResultRow } from "pg";
import type { Response, NextFunction } from "express";
import type { Note } from "../src/repositories/note.respository.js";
type TestRequest = {
  params: { id: string };
  body: unknown;
  user?: { id: number };
};

type TestResponse = {
  status: sinon.SinonStub;
  json: sinon.SinonStub;
};

const createMocks = (
  id = "1",
  body: unknown = {}
) => {
  const req: TestRequest = {
    params: { id },
    body,
    user: { id: 1 },
  };

  const res: TestResponse = {
    status: sinon.stub().returnsThis(),
    json: sinon.stub(),
  };

  const next = sinon.stub();

  return { req, res, next };
};

const callGetById = (
  req: TestRequest,
  res: TestResponse,
  next: sinon.SinonStub
) => getById(
  req as unknown as Parameters<typeof getById>[0],
  res as unknown as Response,
  next as unknown as NextFunction
);

const callCreateNote = (
  req: TestRequest,
  res: TestResponse,
  next: sinon.SinonStub
) => createNote(
  req as unknown as Parameters<typeof createNote>[0],
  res as unknown as Response,
  next as unknown as NextFunction
);

const callUpdateNote = (
  req: TestRequest,
  res: TestResponse,
  next: sinon.SinonStub
) => updateNote(
  req as unknown as Parameters<typeof updateNote>[0],
  res as unknown as Response,
  next as unknown as NextFunction
);
afterEach(() => {
  sinon.restore();
});
const mockQueryResult = <T extends QueryResultRow>(
  rows: T[]
): QueryResult<T> => ({
  rows,
  command: "SELECT",
  rowCount: rows.length,
  oid: 0,
  fields: [],
});

describe("Note controller - getById", () => {
  const invalidIds = ["abc", "-5", "1.5", "2147483648", "0", ""];
  invalidIds.forEach((id) => {
    it(`returns 400 when note ID is ${id}`, async () => {
      try{
      const {req,res,next} = createMocks(id)
      
      await callGetById(req, res, next);
      expect(next.calledOnce).to.equal(true);
      const error = next.firstCall.args[0];
      expect(error).to.be.instanceof(ApiError);
      expect(error.statusCode).to.equal(400);
      }catch(err){
        throw err
      }
    });
  });
  it("returns a note when ID is valid", async ()=>{
    try{
    const fakeNote:Note={
      id: 1,
      user_id: 1,
      title: "Test Note",
      content:"Test content",
      created_at: new Date(),
      updated_at: new Date() 
    }
    const queryStub = sinon.stub(pool, "query").resolves(mockQueryResult<Note>([fakeNote]))
      const {req,res,next} = createMocks("1") 
      await callGetById(req, res, next)
      expect(queryStub.calledOnce).to.equal(true)
      expect(res.json.calledOnceWith(fakeNote)).to.equal(true)
      expect(next.called).to.equal(false)
  }catch(err){
    throw err
  }
  })
  it("passes database errors to next()", async()=>{
    try{
    const dbErr = new Error("Database connection failed")
    sinon.stub(pool, "query").rejects(dbErr)
    const {req,res,next} = createMocks("1")
    
    await callGetById(req, res, next)
    expect(next.calledOnce).to.equal(true)
    expect(next.firstCall.args[0]).to.equal(dbErr)
    }catch(err){
      throw err
    }
  })
});

describe("Note controller - createNote",()=>{
  it("returns 400 when title is missing",async()=>{
    try{
      const {req,res,next} = createMocks("1",{content: "some content"})
    
    await callCreateNote(req,res,next)
    expect(next.calledOnce).to.equal(true)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
    }catch(err){
      throw err
    }
  })
  it("returns 400 when title is only spaces",async()=>{
    try{
      const {req,res,next} = createMocks("1",{title:" "})
    
    await callCreateNote(req,res,next)
    expect(next.calledOnce).to.equal(true)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
    }catch(err){
      throw err
    }
  })

  it("returns 400 when title exceeds 255 chars",async()=>{
    try{
      const {req,res,next} = createMocks("1",{
        title:"a".repeat(256),
      })
    
    await callCreateNote(req,res,next)
    expect(next.calledOnce).to.equal(true)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
    } catch(err){
      throw err
    }
  })

  it("returns 400 when content is not string",async()=>{
    try{
      const {req,res,next} = createMocks("1",{title:"Valid title", content:123})
    
    await callCreateNote(req,res,next)
    expect(next.calledOnce).to.equal(true)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
    }catch(err){
      throw err
    }
  })

  it("create a note when input is valid",async()=>{
    try{
    const fakeNote:Note={
      id:1,
      user_id:1,
      title:"My note",
      content:"Hellowwww",
      created_at: new Date(),
      updated_at: new Date()
    }
    const queryStub = sinon.stub(pool,"query").resolves(mockQueryResult<Note>([fakeNote]))
    const {req,res,next} = createMocks("1",{title:"My note",content:"Hellowwww"})
    
    await callCreateNote(req,res,next)
    expect(queryStub.calledOnce).to.equal(true)
    expect(res.status.calledWith(201)).to.equal(true)
    expect(res.json.calledWith(fakeNote)).to.equal(true)
    expect(next.called).to.equal(false)
  }catch(err){
    throw err
  }
  })

  it("uses emoty content when content is omitted",async()=>{
    try{
    const fakeNote:Note={
      id:1,
      user_id:1,
      title:"My note",
      content: "",
      created_at: new Date(),
      updated_at: new Date()
    }
    const queryStub = sinon.stub(pool,"query").resolves(mockQueryResult<Note>([fakeNote]))
    const {req,res,next} = createMocks("1",{
      title :"My note"
    })
    
    await callCreateNote(req,res,next)
    expect(queryStub.calledOnce).to.equal(true)
    expect(queryStub.firstCall.args[1]).to.deep.equal([
        1,
        "My note",
        "",
      ]);
    expect(res.status.calledWith(201)).to.equal(true)
    expect(res.json.calledWith(fakeNote)).to.equal(true)
    expect(next.called).to.equal(false)
    }catch(err){
      throw err
    }
  })
})

describe("Note controller - updateNote",()=>{
  it("returns 400 when note ID is invalid",async()=>{
    try{
      const {req,res,next} = createMocks("abc",{
        title:"Updated title"
      })
    

    await callUpdateNote(req, res, next)
    expect(next.calledOnce).to.equal(true)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
    }catch(err){
      throw err
    }
  })
  it("returns 400 when title is missing", async()=>{
    try{
      const {req,res,next} = createMocks("1",{
        content:"Updated content"
      })
    
    await callUpdateNote(req,res,next)
    expect(next.calledOnce).to.equal(true)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
    }catch(err){
      throw err
    }
  })
  it("updates a note when ID and body are valid", async()=>{
    try{
    const fakeNote:Note = {
      id: 1,
      user_id: 1,
      title: "Updated title",
      content:"Updated content",
      created_at: new Date(),
      updated_at: new Date()
    }
    const queryStub = sinon.stub(pool,"query").resolves(mockQueryResult<Note>([fakeNote]))
    const {req,res,next} = createMocks("1",{
      title:"Updated title", content: "Updated content"
    })
    
    await callUpdateNote(req,res,next)
    expect(queryStub.calledOnce).to.equal(true)
    expect(res.status.calledWith(200)).to.equal(true)
    expect(res.json.calledWith(fakeNote)).to.equal(true)
    expect(next.called).to.equal(false)
  }catch(err){
    throw err
  }
  })
})
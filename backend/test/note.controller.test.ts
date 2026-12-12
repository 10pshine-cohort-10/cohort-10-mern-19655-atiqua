import { describe, it } from "mocha";
import { expect } from "chai";
import sinon from "sinon";
import { getById, createNote, updateNote } from "../src/controllers/note.controller.js";
import ApiError from "../src/utils/ApiError.js";
import { pool } from "../src/config/db.js";

afterEach(() => {
  sinon.restore();
});

describe("Note controller - getById", () => {
  const invalidIds = ["abc", "-5", "1.5", "2147483648", "0", ""];
  invalidIds.forEach((id) => {
    it(`returns 400 when note ID is ${id}`, async () => {
      const req = {
        params: { id },
        user: { id: 1 },
      } as any;

      const res = {} as any;
      const next = sinon.stub();
      await getById(req, res, next);
      expect(next.calledOnce).to.equal(true);
      const error = next.firstCall.args[0];
      expect(error).to.be.instanceof(ApiError);
      expect(error.statusCode).to.equal(400);
    });
  });
  it("returns a note when ID is valid", async ()=>{
    const fakeNote={
      id: 1,
      user_id: 1,
      title: "Test Note",
      content:"Test content",
      created_at: new Date(),
      updated_at: new Date() 
    }
    const queryStub = sinon.stub(pool, "query").resolves({
      rows: [fakeNote],
      rowCount: 1,

    } as any)
    const req = {
      params: {id: "1"},
      user: {id:1},
    } as any
    const res = {
      json: sinon.stub(),
      } as any
      const next = sinon.stub()
      await getById(req, res, next)
      expect(queryStub.calledOnce).to.equal(true)
      expect(res.json.calledWith(fakeNote)).to.equal(true)
      expect(next.called).to.equal(false)
  })
  it("passes database errors to next()", async()=>{
    const dbErr = new Error("Database connection failed")
    sinon.stub(pool, "query").rejects(dbErr)
    const req = {
      params: {id: "1"},
      user: {id:1},
    }as any
    const res = {
      json:sinon.stub(),
    }as any
    const next = sinon.stub()
    await getById(req, res, next)
    expect(next.calledOnce).to.equal(true)
    expect(next.firstCall.args[0]).to.equal(dbErr)
  })
});

describe("Note controller - createNote",()=>{
  it("returns 400 when title is missing",async()=>{
    const req = {
      body:{
        content:"some content",
      },
        user:{id:1},
      }as any
      const res = {
        status: sinon.stub().returnsThis(),
        json: sinon.stub()
      } as any
    const next = sinon.stub()
    await createNote(req,res,next)
    expect(next.calledOnce).to.equal(true)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
  })
  it("returns 400 when title is only spaces",async()=>{
    const req = {
      body:{
        title: "  "
      },
      user:{id:1}
    }as any
    const res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub()
    }as any
    const next = sinon.stub()
    await createNote(req,res,next)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
  })

  it("returns 400 when title exceeds 255 chars",async()=>{
    const req = {
      body:{title:"a".repeat(256)},
      user:{id:1}
    }as any
    const res = {
      status: sinon.stub().returnsThis(),
      json:sinon.stub()
    }as any
    const next = sinon.stub()
    await createNote(req,res,next)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
  })

  it("returns 400 when content is not string",async()=>{
    const req = {
      body:{title:"Valid title", content:123},
      user:{id:1}
    }as any
    const res = {
      status:sinon.stub().returnsThis(),
      json: sinon.stub()
    } as any
    const next = sinon.stub()
    await createNote(req,res,next)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
  })

  it("create a note when input is valid",async()=>{
    const fakeNote={
      id:1,
      user_id:1,
      title:"My note",
      content:"Hellowwww",
      created_at: new Date(),
      updated_at: new Date()
    }
    const queryStub = sinon.stub(pool,"query").resolves({
      rows:[fakeNote],
      rowCount:1
    }as any)
    const req = {
      body:{title:"My note", content:"Hellowwww"},
      user:{id:1}
    } as any
    const res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub()
    }as any
    const next = sinon.stub()
    await createNote(req,res,next)
    expect(queryStub.calledOnce).to.equal(true)
    expect(res.status.calledWith(201)).to.equal(true)
    expect(res.json.calledWith(fakeNote)).to.equal(true)
    expect(next.called).to.equal(false)
  })

  it("uses emoty content when content is omitted",async()=>{
    const fakeNote={
      id:1,
      user_id:1,
      title:"My note",
      content: "",
      created_at: new Date(),
      updated_at: new Date()
    }
    const queryStub = sinon.stub(pool,"query").resolves({
      rows:[fakeNote],
      rowCount:1
    }as any)
    const req = {
      body:{title:"My note"},
      user:{id:1}
    }as any
    const res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub()
    }as any
    const next= sinon.stub()
    await createNote(req,res,next)
    expect(queryStub.calledOnce).to.equal(true)
    expect(res.status.calledWith(201)).to.equal(true)
    expect(res.json.calledWith(fakeNote)).to.equal(true)
    expect(next.called).to.equal(false)
  })
})

describe("Note controller - updateNote",()=>{
  it("returns 400 when note ID is invalid",async()=>{
    const req = {
      params: {id: "abc"},
      body: {title: "Updated title"},
      user:{id:1}
    }as any
    const res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub()
    }as any

    const next = sinon.stub()

    await updateNote(req, res, next)
    expect(next.calledOnce).to.equal(true)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
  })
  it("returns 400 when title is missing", async()=>{
    const req = {
      params: {id:"1"},
      body:{content: "Updated content"},
      user:{id:1}
    }as any
    const res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub()
    }as any
    const next = sinon.stub()
    await updateNote(req,res,next)
    expect(next.calledOnce).to.equal(true)
    expect(next.firstCall.args[0].statusCode).to.equal(400)
  })
  it("updates a note when ID and body are valid", async()=>{
    const fakeNote = {
      id: 1,
      user_id: 1,
      title: "Updated title",
      content:"Updated content",
      created_at: new Date(),
      updated_at: new Date()
    }
    const queryStub = sinon.stub(pool,"query").resolves({
      rows:[fakeNote],
      rowCount:1
    }as any)
    const req = {
      params:{id:"1"},
      body:{title:"Updated title", content: "Updated content"},
      user:{id:1}
    }as any
    const res = {
      status:sinon.stub().returnsThis(),
      json: sinon.stub()
    }as any
    const next = sinon.stub()
    await updateNote(req,res,next)
    expect(queryStub.calledOnce).to.equal(true)
    expect(res.status.calledWith(200)).to.equal(true)
    expect(res.json.calledWith(fakeNote)).to.equal(true)
    expect(next.called).to.equal(false)
  })
})
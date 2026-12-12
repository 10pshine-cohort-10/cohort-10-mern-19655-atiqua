import { describe, it } from "mocha";
import { expect } from "chai";
import sinon from "sinon";
import { getById } from "../src/controllers/note.controller.js";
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

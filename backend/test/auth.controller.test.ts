import { describe, it, afterEach } from "mocha";
import { expect } from "chai";
import sinon from "sinon";
import bcrypt from "bcryptjs";
import { pool } from "../src/config/db.js";
import ApiError from "../src/utils/ApiError.js";
import { signup, login, getMe } from "../src/controllers/auth.controller.js";

afterEach(() => {
  sinon.restore();
});
const createMocks = () => {
  const req: any = { body: {} };
  const res: any = {
    status: sinon.stub().returnsThis(),
    json: sinon.stub(),
    set: sinon.stub().returnsThis(),
  };
  const next = sinon.stub();
  return { req, res, next };
};
describe("Auth controller - signup", () => {
  it("passes an error when name is missing", async () => {
    const { req, res, next } = createMocks();
    req.body = { email: "test@123gmail.com", password: "password123" };
    await signup(req, res, next);
    expect(next.calledOnce).to.equal(true);
    expect(next.firstCall.args[0]).to.be.instanceOf(ApiError);
    expect(next.firstCall.args[0].statusCode).to.equal(400);
  });
  it("passes an error when email is invalid", async () => {
    const { req, res, next } = createMocks();
    req.body = { name: "Test", email: "invalid", password: "password123" };
    await signup(req, res, next);
    expect(next.calledOnce).to.equal(true);
    expect(next.firstCall.args[0].statusCode).to.equal(400);
  });
  it("passes an error when password is too short", async () => {
    const { req, res, next } = createMocks();
    req.body = { name: "Test", email: "test@123gmail.com", password: "123" };
    await signup(req, res, next);
    expect(next.calledOnce).to.equal(true);
    expect(next.firstCall.args[0].statusCode).to.equal(400);
  });
  it("creates a user when input is valid", async () => {
    const { req, res, next } = createMocks();
    req.body = {
      name: "Test",
      email: "test@123gmail.com",
      password: "password123",
    };
    const fakeUser = {
      id: 1,
      name: "Test",
      email: "test@123gmail.com",
      password_hash: "hashed-password",
      created_at: new Date(),
    };
    const queryStub = sinon.stub(pool, "query");
    queryStub.onFirstCall().resolves({ rows: [] } as any);
    queryStub.onSecondCall().resolves({ rows: [fakeUser] } as any);
    await signup(req, res, next);
    expect(res.status.calledWith(201)).to.equal(true);
    expect(res.json.calledOnce).to.equal(true);
    expect(next.called).to.equal(false);
  });
  it("passes service errors to next", async () => {
    const { req, res, next } = createMocks();
    req.body = {
      name: "Test",
      email: "test@123gmail.com",
      password: "password123",
    };
    const error = new Error("Database connection failed");
    sinon.stub(pool, "query").rejects(error);

    await signup(req, res, next);

    expect(next.calledOnceWith(error)).to.equal(true);
  });
});

describe("Auth controller - login", () => {
  it("passes an error when email or password is missing", async () => {
    const { req, res, next } = createMocks();
    req.body = { email: "", password: "" };

    await login(req, res, next);
    expect(next.calledOnce).to.equal(true);
    expect(next.firstCall.args[0].statusCode).to.equal(400);
  });
   it("logs in when credentials are valid", async () => {
    const { req, res, next } = createMocks();
    req.body = { email: "test@123gmail.com", password: "password123" };
    const passwordHash = await bcrypt.hash("password123",10) 
    const fakeUser = {
        id: 1,
        name: "Test",
        email:"test@123gmail.com",
        password_hash: passwordHash,
        created_at: new Date()
    }
    sinon.stub(pool,"query").resolves({rows:[fakeUser]} as any)
    await login(req, res, next);
    expect(res.json.calledOnce).to.equal(true);
    expect(next.called).to.equal(false);
  });
   it("passes service errors to next", async () => {
    const { req, res, next } = createMocks();
    req.body = { email: "test@123gmail.com", password: "password123" };
    const error = new Error("Database connection failed")
    sinon.stub(pool,"query").rejects(error)
    
    await login(req, res, next);
    expect(next.calledOnceWith(error)).to.equal(true);
    
  });
});
describe("Auth controller - getMe", () => {
  it("passes 401 when user ID is missing", async () => {
    const { req, res, next } = createMocks();

    await getMe(req, res, next);

    expect(next.calledOnce).to.equal(true);
    expect(next.firstCall.args[0].statusCode).to.equal(401);
  });

  it("passes 404 when user does not exist", async () => {
    const { req, res, next } = createMocks();
    req.user = { id: 1 };

    sinon.stub(pool, "query").resolves({ rows: [] } as any);

    await getMe(req, res, next);

    expect(next.calledOnce).to.equal(true);
    expect(next.firstCall.args[0].statusCode).to.equal(404);
  });

  it("returns user details when user exists", async () => {
    const { req, res, next } = createMocks();
    req.user = { id: 1 };

    const fakeUser = {
      id: 1,
      name: "Test User",
      email: "test@example.com",
      password_hash: "secret-hash",
      created_at: new Date(),
    };

    sinon.stub(pool, "query").resolves({ rows: [fakeUser] } as any);

    await getMe(req, res, next);

    expect(res.set.calledWith("Cache-Control", "no-store")).to.equal(true);
    expect(
      res.json.calledWith({
        id: 1,
        name: "Test User",
        email: "test@example.com",
      }),
    ).to.equal(true);
    expect(next.called).to.equal(false);
  });

  it("passes database errors to next", async () => {
    const { req, res, next } = createMocks();
    req.user = { id: 1 };

    const error = new Error("Database connection failed");
    sinon.stub(pool, "query").rejects(error);

    await getMe(req, res, next);

    expect(next.calledOnceWith(error)).to.equal(true);
  });
});

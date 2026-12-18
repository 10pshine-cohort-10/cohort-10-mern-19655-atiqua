import { describe, it, afterEach } from "mocha";
import { expect } from "chai";
import sinon from "sinon";
import bcrypt from "bcryptjs";
import { pool } from "../src/config/db.js";
import ApiError from "../src/utils/ApiError.js";
import { signup, login, getMe } from "../src/controllers/auth.controller.js";
import type { Request, Response, NextFunction } from "express";
import type { User } from "../src/repositories/user.respository.js";
import type { QueryResult, QueryResultRow } from "pg";

afterEach(() => {
  sinon.restore();
});
type TestRequest = {
  body: unknown;
  user?: { id: number };
};

type TestResponse = {
  status: sinon.SinonStub;
  json: sinon.SinonStub;
  set: sinon.SinonStub;
};

const createMocks = () => {
  const req: TestRequest = {
    body: {},
  };

  const res: TestResponse = {
    status: sinon.stub().returnsThis(),
    json: sinon.stub(),
    set: sinon.stub().returnsThis(),
  };

  const next = sinon.stub();

  return { req, res, next };
};
const callSignup = (
  req: TestRequest,
  res: TestResponse,
  next: sinon.SinonStub,
) =>
  signup(
    req as Parameters<typeof signup>[0],
    res as unknown as Response,
    next as unknown as NextFunction,
  );

const callLogin = (
  req: TestRequest,
  res: TestResponse,
  next: sinon.SinonStub,
) =>
  login(
    req as Parameters<typeof login>[0],
    res as unknown as Response,
    next as unknown as NextFunction,
  );

const callGetMe = (
  req: TestRequest,
  res: TestResponse,
  next: sinon.SinonStub,
) =>
  getMe(
    req as Request,
    res as unknown as Response,
    next as unknown as NextFunction,
  );
const mockQueryResult = <T extends QueryResultRow>(
  rows: T[],
): QueryResult<T> => ({
  rows,
  command: "SELECT",
  rowCount: rows.length,
  oid: 0,
  fields: [],
});
describe("Auth controller - signup", () => {
  it("passes an error when name is missing", async () => {
    try {
      const { req, res, next } = createMocks();
      req.body = { email: "test@123gmail.com", password: "password123" };
      await callSignup(req, res, next);
      expect(next.calledOnce).to.equal(true);
      expect(next.firstCall.args[0]).to.be.instanceOf(ApiError);
      expect(next.firstCall.args[0].statusCode).to.equal(400);
    } catch (err) {
      throw err;
    }
  });
  it("passes an error when email is invalid", async () => {
    try {
      const { req, res, next } = createMocks();
      req.body = { name: "Test", email: "invalid", password: "password123" };
      await callSignup(req, res, next);
      expect(next.calledOnce).to.equal(true);
      expect(next.firstCall.args[0].statusCode).to.equal(400);
    } catch (err) {
      throw err;
    }
  });
  it("passes an error when password is too short", async () => {
    try {
      const { req, res, next } = createMocks();
      req.body = { name: "Test", email: "test@123gmail.com", password: "123" };
      await callSignup(req, res, next);
      expect(next.calledOnce).to.equal(true);
      expect(next.firstCall.args[0].statusCode).to.equal(400);
    } catch (err) {
      throw err;
    }
  });
  it("creates a user when input is valid", async () => {
    try {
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
      queryStub.onFirstCall().resolves(mockQueryResult<User>([]));
      queryStub.onSecondCall().resolves(mockQueryResult<User>([fakeUser]));
      await callSignup(req, res, next);
      expect(res.status.calledWith(201)).to.equal(true);
      expect(res.json.calledOnce).to.equal(true);
      expect(next.called).to.equal(false);
    } catch (err) {
      throw err;
    }
  });
  it("passes service errors to next", async () => {
    try {
      const { req, res, next } = createMocks();
      req.body = {
        name: "Test",
        email: "test@123gmail.com",
        password: "password123",
      };
      const error = new Error("Database connection failed");
      sinon.stub(pool, "query").rejects(error);

      await callSignup(req, res, next);

      expect(next.calledOnceWith(error)).to.equal(true);
    } catch (err) {
      throw err;
    }
  });
});

describe("Auth controller - login", () => {
  it("passes an error when email or password is missing", async () => {
    try {
      const { req, res, next } = createMocks();
      req.body = { email: "", password: "" };

      await callLogin(req, res, next);
      expect(next.calledOnce).to.equal(true);
      expect(next.firstCall.args[0].statusCode).to.equal(400);
    } catch (err) {
      throw err;
    }
  });
  it("logs in when credentials are valid", async () => {
    try {
      const { req, res, next } = createMocks();
      req.body = { email: "test@123gmail.com", password: "password123" };
      const passwordHash = await bcrypt.hash("password123", 10);
      const fakeUser = {
        id: 1,
        name: "Test",
        email: "test@123gmail.com",
        password_hash: passwordHash,
        created_at: new Date(),
      };
      sinon.stub(pool, "query").resolves(mockQueryResult<User>([fakeUser]));
      await callLogin(req, res, next);
      expect(res.json.calledOnce).to.equal(true);
      expect(next.called).to.equal(false);
    } catch (err) {
      throw err;
    }
  });
  it("passes service errors to next", async () => {
    try {
      const { req, res, next } = createMocks();
      req.body = { email: "test@123gmail.com", password: "password123" };
      const error = new Error("Database connection failed");
      sinon.stub(pool, "query").rejects(error);

      await callLogin(req, res, next);
      expect(next.calledOnceWith(error)).to.equal(true);
    } catch (err) {
      throw err;
    }
  });
});
describe("Auth controller - getMe", () => {
  it("passes 401 when user ID is missing", async () => {
    try {
      const { req, res, next } = createMocks();

      await callGetMe(req, res, next);

      expect(next.calledOnce).to.equal(true);
      expect(next.firstCall.args[0].statusCode).to.equal(401);
    } catch (err) {
      throw err;
    }
  });

  it("passes 404 when user does not exist", async () => {
    try {
      const { req, res, next } = createMocks();
      req.user = { id: 1 };

      sinon.stub(pool, "query").resolves(mockQueryResult<User>([]));

      await callGetMe(req, res, next);

      expect(next.calledOnce).to.equal(true);
      expect(next.firstCall.args[0].statusCode).to.equal(404);
    } catch (err) {
      throw err;
    }
  });

  it("returns user details when user exists", async () => {
    try {
      const { req, res, next } = createMocks();
      req.user = { id: 1 };

      const fakeUser = {
        id: 1,
        name: "Test User",
        email: "test@example.com",
        password_hash: "secret-hash",
        created_at: new Date(),
      };

      sinon.stub(pool, "query").resolves(mockQueryResult<User>([fakeUser]));

      await callGetMe(req, res, next);

      expect(res.set.calledWith("Cache-Control", "no-store")).to.equal(true);
      expect(
        res.json.calledWith({
          id: 1,
          name: "Test User",
          email: "test@example.com",
        }),
      ).to.equal(true);
      expect(next.called).to.equal(false);
    } catch (err) {
      throw err;
    }
  });

  it("passes database errors to next", async () => {
    try {
      const { req, res, next } = createMocks();
      req.user = { id: 1 };

      const error = new Error("Database connection failed");
      sinon.stub(pool, "query").rejects(error);

      await callGetMe(req, res, next);

      expect(next.calledOnceWith(error)).to.equal(true);
    } catch (err) {
      throw err;
    }
  });
});

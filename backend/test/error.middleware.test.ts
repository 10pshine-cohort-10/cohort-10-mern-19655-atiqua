
import { describe, it, afterEach } from "mocha";
import { expect } from "chai";
import sinon from "sinon";
import type { Request, Response, NextFunction } from "express";
import ApiError from "../src/utils/ApiError.js";
import logger from "../src/utils/logger.js";
import { errorHandler, notFound } from "../src/middleware/error.middleware.js";

afterEach(() => {
  sinon.restore();
});

type TestRequest = {
  id: string;
};

type TestResponse = {
  status: sinon.SinonStub;
  json: sinon.SinonStub;
};

const createMocks = (id = "test-123") => {
  const req: TestRequest = { id };

  const res: TestResponse = {
    status: sinon.stub().returnsThis(),
    json: sinon.stub(),
  };

  const next = sinon.stub();

  return { req, res, next };
};

const callNotFound = (
  next: sinon.SinonStub
) => notFound(
  {} as Request,
  {} as Response,
  next as unknown as NextFunction
);

const callErrorHandler = (
  err: Error,
  req: TestRequest,
  res: TestResponse,
  next: sinon.SinonStub
) => errorHandler(
  err,
  req as unknown as Request,
  res as unknown as Response,
  next as unknown as NextFunction
);

describe("Error middleware - notFound", () => {
  it("passes a 404 apierror to next()", () => {
    const next = sinon.stub();

    callNotFound(next);

    expect(next.calledOnce).to.equal(true);

    const error = next.firstCall.args[0];

    expect(error).to.be.instanceOf(ApiError);
    expect(error.statusCode).to.equal(404);
    expect(error.message).to.equal("Route not found");
  });
});

describe("Error middleware - errorHandler", () => {
  it("returns the correct status and message for ApiError", () => {
    const err = new ApiError(403, "Access denied");
    const { req, res, next } = createMocks("test-123");

    sinon.stub(logger, "error");

    callErrorHandler(err, req, res, next);

    expect(res.status.calledWith(403)).to.equal(true);
    expect(res.json.calledWith({
      status: "error",
      message: "Access denied",
      requestId: "test-123",
    })).to.equal(true);
  });

  it("returns 500 for unexpected errors", () => {
    const err = new Error("Database connection failed");
    const { req, res, next } = createMocks("test-456");

    sinon.stub(logger, "error");

    callErrorHandler(err, req, res, next);

    expect(res.status.calledWith(500)).to.equal(true);
    expect(res.json.calledWith({
      status: "error",
      message: "Something went wrong",
      requestId: "test-456",
    })).to.equal(true);
  });

  it("returns 400 for invalid JSON payload", () => {
    const err = Object.assign(new Error("Invalid JSON"), {
      status: 400,
      type: "entity.parse.failed",
    });

    const { req, res, next } = createMocks("test-400");

    sinon.stub(logger, "error");

    callErrorHandler(err, req, res, next);

    expect(res.status.calledWith(400)).to.equal(true);
    expect(res.json.calledWith({
      status: "error",
      message: "Invalid JSON payload",
      requestId: "test-400",
    })).to.equal(true);
  });

  it("returns 413 for oversized payload", () => {
    const err = Object.assign(new Error("Payload too large"), {
      status: 413,
      type: "entity.too.large",
    });

    const { req, res, next } = createMocks("test-413");

    sinon.stub(logger, "error");

    callErrorHandler(err, req, res, next);

    expect(res.status.calledWith(413)).to.equal(true);
    expect(res.json.calledWith({
      status: "error",
      message: "Payload too large",
      requestId: "test-413",
    })).to.equal(true);
  });

  it("returns 415 for unsupported charset", () => {
    const err = Object.assign(new Error("Unsupported charset"), {
      status: 415,
      type: "charset.unsupported",
    });

    const { req, res, next } = createMocks("test-415");

    sinon.stub(logger, "error");

    callErrorHandler(err, req, res, next);

    expect(res.status.calledWith(415)).to.equal(true);
    expect(res.json.calledWith({
      status: "error",
      message: "Invalid JSON payload",
      requestId: "test-415",
    })).to.equal(true);
  });

  it("returns 415 for unsupported encoding", () => {
    const err = Object.assign(new Error("Unsupported encoding"), {
      status: 415,
      type: "encoding.unsupported",
    });

    const { req, res, next } = createMocks("test-415-encoding");

    sinon.stub(logger, "error");

    callErrorHandler(err, req, res, next);

    expect(res.status.calledWith(415)).to.equal(true);
    expect(res.json.calledWith({
      status: "error",
      message: "Invalid JSON payload",
      requestId: "test-415-encoding",
    })).to.equal(true);
  });
});

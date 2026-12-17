import {describe, it} from "mocha"
import {expect} from "chai"
import sinon from "sinon"
import jwt from "jsonwebtoken"
import { requireAuth } from "../src/middleware/auth.middleware.js"
import type { Request, Response, NextFunction } from "express";
import { env } from "../src/config/env.js" 
import ApiError from "../src/utils/ApiError.js"

type TestRequest = {
  headers: {
    authorization?: string;
  };
  user?: { id: number };
};

const createMocks = (authorization?: string) => {
  const req: TestRequest = {
    headers: authorization ? { authorization } : {},
  };

  const res = {} as Response;
  const next = sinon.stub();

  return { req, res, next };
};

const callRequireAuth = (
  req: TestRequest,
  res: Response,
  next: sinon.SinonStub
) => requireAuth(
  req as Request,
  res,
  next as unknown as NextFunction
);

describe("auth middleware - requireAuth",()=>{
    it("returns 401 when token is missing",()=>{
        const {req, res, next} = createMocks()
        callRequireAuth(req,res,next)
        
        expect(next.calledOnce).to.equal(true)
        const err = next.firstCall.args[0]
        expect(err).to.be.instanceOf(ApiError)
        expect(err.statusCode).to.equal(401)
    })
    it("returns 401 when token is invalid",()=>{
        const {req,res,next} = createMocks("Bearer invalid-token")
        callRequireAuth(req,res,next)
        
        expect(next.calledOnce).to.equal(true)
        const err = next.firstCall.args[0]
        expect(err).to.be.instanceOf(ApiError)
        expect(err.statusCode).to.equal(401)
    })
    it("attach user to request when valid token",()=>{
        const token = jwt.sign(
            {id:1},
            env.jwt.secret,
            {expiresIn: "1h"}
        )
        const {req,res,next} = createMocks(`Bearer ${token}`)
        callRequireAuth(req,res,next)
        
        expect(req.user).to.deep.equal({id:1})
        expect(next.calledOnce).to.equal(true)
        expect(next.firstCall.args[0]).to.equal(undefined)  
    })
})
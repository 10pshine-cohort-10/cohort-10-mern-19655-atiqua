import {describe, it} from "mocha"
import {expect} from "chai"
import sinon from "sinon"
import jwt from "jsonwebtoken"
import { requireAuth } from "../src/middleware/auth.middleware.js"
import { env } from "../src/config/env.js" 
import ApiError from "../src/utils/ApiError.js"

describe("auth middleware - requireAuth",()=>{
    it("returns 401 when token is missing",()=>{
        const req = {
            headers:{},
        } as any
        const next = sinon.stub()
        requireAuth(req,{} as any, next)
        expect(next.calledOnce).to.equal(true)
        const err = next.firstCall.args[0]
        expect(err).to.be.instanceOf(ApiError)
        expect(err.statusCode).to.equal(401)
    })
    it("returns 401 when token is invalid",()=>{
        const req = {
            headers: {
                authorization:"Bearer invalid-token"
            }
        }as any
        const next = sinon.stub()
        requireAuth(req,{}as any, next)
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
        const req = {
            headers:{
                authorization : `Bearer ${token}`
            }
        } as any
        const next = sinon.stub()
        requireAuth(req,{} as any, next)
        expect(req.user).to.deep.equal({id:1})
        expect(next.calledOnce).to.equal(true)
        expect(next.firstCall.args[0]).to.equal(undefined)  
    })
})
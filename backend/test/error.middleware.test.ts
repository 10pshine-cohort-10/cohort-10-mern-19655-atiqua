import {describe, it, afterEach} from "mocha"
import {expect} from "chai"
import sinon from "sinon"
import ApiError from "../src/utils/ApiError.js"
import logger from "../src/utils/logger.js"
import { errorHandler, notFound } from "../src/middleware/error.middleware.js"

afterEach(()=>{
    sinon.restore()
})
describe("Error middleware - notFound",()=>{
    it("passes a 404 apierror to next()",()=>{
        const next = sinon.stub()
        notFound({} as any, {} as any, next)
        expect(next.calledOnce).to.equal(true)
        const error = next.firstCall.args[0]
        expect(error).to.be.instanceOf(ApiError)
        expect(error.statusCode).to.equal(404)
        expect(error.message).to.equal("Route not found")
    })
})

describe("Error middleware - errorHandler", ()=>{
    it("returns the correct status and message for ApiError",()=>{
        const err = new ApiError(403, "Access denied")
        const req = {id: "test-123"} as any
        const res = {
            status: sinon.stub().returnsThis(),
            json: sinon.stub()
        }as any
        const next = sinon.stub()
        sinon.stub(logger, "error")
        errorHandler(err, req,res, next)
        expect(res.status.calledWith(403)).to.equal(true)
        expect(res.json.calledWith({
            status:"error",
            message:"Access denied",
            requestId: "test-123"
        })
    ).to.equal(true)
    })
    it("returns 500 for unexpected errors",()=>{
        const err = new Error("Database connection failed")
        const req = {id:"test-456"}as any
        const res= {
            status: sinon.stub().returnsThis(),
            json: sinon.stub()
        }as any
        const next = sinon.stub()
        sinon.stub(logger,"error")
        errorHandler(err,req,res,next)
        expect(res.status.calledWith(500)).to.equal(true)
        expect(res.json.calledWith({
            status: "error",
            message: "Something went wrong",
            requestId: "test-456"
        })).to.equal(true)  
    })
    it("returns 400 for invalid JSON payload",()=>{
        const err = Object.assign(new Error("Invalid JSON"),{
            status: 400,
            type: "entity.parse.failed"
        })
        const req = {id:"test-400"} as any
        const res = {
            status: sinon.stub().returnsThis(),
            json: sinon.stub()
        }as any
        const next = sinon.stub()
        sinon.stub(logger, "error")
        errorHandler(err,req,res,next)
        expect(res.status.calledWith(400)).to.equal(true)
        expect(res.json.calledWith({
            status: "error",
            message: "Invalid JSON payload",
            requestId: "test-400"
        })).to.equal(true)
    })
    it("returns 413 for oversized paylaod",()=>{
        const err = Object.assign(new Error("Payload too large"),{
            status: 413,
            type: "entity.too.large"
        })
        const req= {id:"test-413"} as any
        const res = {
            status: sinon.stub().returnsThis(),
            json: sinon.stub()
        }as any
        const next = sinon.stub()

        sinon.stub(logger, "error")
        errorHandler(err,req,res,next)
        expect(res.status.calledWith(413)).to.equal(true)
        expect(res.json.calledWith({
            status:"error",
            message:"Payload too large",
            requestId: "test-413"
        })).to.equal(true)
    })
    it("returns 415 for unsupported charset",()=>{
        const err = Object.assign(new Error("Unsupported charset"),{
            status: 415,
            type: "charset.unsupported"
        })
        const req= {id:"test-415"} as any
        const res = {
            status: sinon.stub().returnsThis(),
            json: sinon.stub()
        }as any
        const next = sinon.stub()

        sinon.stub(logger, "error")
        errorHandler(err,req,res,next)
        expect(res.status.calledWith(415)).to.equal(true)
        expect(res.json.calledWith({
            status:"error",
            message:"Invalid JSON payload",
            requestId: "test-415"
        })).to.equal(true)
    })
     it("returns 415 for unsupported encoding",()=>{
        const err = Object.assign(new Error("Unsupported encoding"),{
            status: 415,
            type: "encoding.unsupported"
        })
        const req= {id:"test-415-encoding"} as any
        const res = {
            status: sinon.stub().returnsThis(),
            json: sinon.stub()
        }as any
        const next = sinon.stub()

        sinon.stub(logger, "error")
        errorHandler(err,req,res,next)
        expect(res.status.calledWith(415)).to.equal(true)
        expect(res.json.calledWith({
            status:"error",
            message:"Invalid JSON payload",
            requestId: "test-415-encoding"
        })).to.equal(true)
    })
})
import { describe } from "mocha";
import {expect} from "chai"
import sinon from "sinon";
import bcrypt from "bcryptjs";
import { pool } from "../src/config/db.js";
import ApiError from "../src/utils/ApiError.js";
import { signUpUser, loginUser } from "../src/services/auth.service.js";
import { login } from "../src/controllers/auth.controller.js";

afterEach(()=>{
    sinon.restore()
})
describe("auth service -signup user",()=>{
    it("throw 409 when email already exists",async()=>{
        const existingUser = {
            id: 1,
            name: "Test",
            email:"test@123gmail.com",
            password_hashed:"hashed-password",
            created_at: new Date()
        }
        sinon.stub(pool,"query").resolves({
            rows: [existingUser],
            rowCount: 1
        }as any)
        try{
            await signUpUser("Test","test@123gmail.com","password123")
            throw new Error("Expected signup to fail")
        }catch(err){
            expect(err).to.instanceOf(ApiError)
            expect((err as ApiError).statusCode).to.equal(409)
        }
    })
    it("thorw 400 when password is too long", async()=>{
        const err = await signUpUser("Test","test@123gaml.com","a".repeat(73)).catch((err)=>err)
        expect(err).to.be.instanceOf(ApiError)
        expect((err as ApiError).statusCode).to.equal(400)
    })
})

describe("auth service -loginUser",()=>{
 it("throw 401 when password is incorrect",async()=>{
    const existingUser = {
        id: 1,
        name: "Test",
        email:"test@123gmail.com",
        password_hashed:"hashed-password",
        created_at: new Date()
    }
    sinon.stub(pool,"query").resolves({
        rows:[existingUser],
        rowCount: 1
    }as any)
    sinon.stub(bcrypt,"compare").resolves(false)
    try{
        await loginUser("test@123gmail.com","wrongpassword")
        throw new Error("expected login to fail")
    }catch(err){
        expect(err).to.instanceOf(ApiError)
        expect((err as ApiError).statusCode).to.equal(401)
    }
 })

 it("thorws 401 when email does not exist",async()=>{
    sinon.stub(pool,"query").resolves({
        rows:[],
        rowCount:0
    }as any)
    const compStub = sinon.stub(bcrypt,"compare")
    try{
        await loginUser("unknown@123gmail.com","password123")
        throw new Error("expected login to fail")
    }catch(err){
        expect(err).to.instanceOf(ApiError)
        expect((err as ApiError).statusCode).to.equal(401)
    }
    expect(compStub.called).to.equal(false)
 })

 it("return users and token when credentials are correct",async ()=>{
    const existingUser = {
        id: 1,
        name:"Test",
        email:"test@123gmail.com",
        password_hashed: "hashed-password",
        created_at: new Date()
    }
    sinon.stub(pool,"query").resolves({
        rows:[existingUser],
        rowCount: 1
    }as any)
    sinon.stub(bcrypt,"compare").resolves(true)
    const res = await loginUser("test@123gamil.com","password123")
    expect(res.user).to.deep.equal({
        id:1,
        name:"Test",
        email:"test@123gmail.com"
    })
    expect(res.token).to.be.a("string").and.not.empty
 })

 it("throw 400 when password is too long", async()=>{
    const err = await loginUser("test@123gmail.com","a".repeat(73)).catch(err=>err)
    expect(err).to.instanceOf(ApiError)
    expect((err as ApiError).statusCode).to.equal(400)
 })
})
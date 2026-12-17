import { describe } from "mocha";
import {expect} from "chai"
import sinon from "sinon";
import bcrypt from "bcryptjs";
import { pool } from "../src/config/db.js";
import ApiError from "../src/utils/ApiError.js";
import { signUpUser, loginUser } from "../src/services/auth.service.js";
import type { QueryResult, QueryResultRow } from "pg";
import type { User } from "../src/repositories/user.respository.js";

afterEach(()=>{
    sinon.restore()
})
const createQueryResult = <T extends QueryResultRow>(rows: T[]):QueryResult<T> =>({
    rows,
    command:"SELECT",
    rowCount:rows.length,
    oid:0,
    fields:[]
})
describe("auth service -signup user",()=>{
    it("throw 409 when email already exists",async()=>{
        const existingUser = {
            id: 1,
            name: "Test",
            email:"test@123gmail.com",
            password_hash:"hashed-password",
            created_at: new Date()
        }
        sinon.stub(pool,"query").resolves(createQueryResult([existingUser]))
        let caughtError: unknown
        try{
            await signUpUser("Test","test@123gmail.com","password123")
            
        }catch(err){
            caughtError = err
        }
        expect(caughtError).to.be.instanceOf(ApiError)
        expect((caughtError as ApiError).statusCode).to.equal(409)
    })
    it("thorw 400 when password is too long", async()=>{
        let caughtError:unknown
        try{
         await signUpUser("Test","test@123gaml.com","a".repeat(73))
        }catch (err){
         caughtError = err
        }
         expect(caughtError).to.be.instanceOf(ApiError)
        expect((caughtError as ApiError).statusCode).to.equal(400)
    })
})

describe("auth service -loginUser",()=>{
 it("throw 401 when password is incorrect",async()=>{
    const existingUser = {
        id: 1,
        name: "Test",
        email:"test@123gmail.com",
        password_hash:"hashed-password",
        created_at: new Date()
    }
    sinon.stub(pool,"query").resolves(createQueryResult([existingUser]))
    const compareStub = sinon.stub(bcrypt,"compare").resolves(false)
    let caughtError: unknown
    try{
        await loginUser("test@123gmail.com","wrongpassword")
        
    }catch(err){
        caughtError = err
    }
     expect(caughtError).to.be.instanceOf(ApiError)
        expect((caughtError as ApiError).statusCode).to.equal(401)
        expect(compareStub.calledOnceWith("wrongpassword","hashed-password")).to.equal(true)
 })

 it("thorws 401 when email does not exist",async()=>{
    sinon.stub(pool,"query").resolves(createQueryResult<User>([]))
    const compareStub = sinon.stub(bcrypt,"compare")
    let caughtError:unknown
    try{
        await loginUser("unknown@123gmail.com","password123")
       
    }catch(err){
        caughtError = err
    }
    expect(caughtError).to.be.instanceOf(ApiError)
        expect((caughtError as ApiError).statusCode).to.equal(401)
        expect(compareStub.called).to.equal(false)
 })

 it("return users and token when credentials are correct",async ()=>{
    const existingUser = {
        id: 1,
        name:"Test",
        email:"test@123gmail.com",
        password_hash: "hashed-password",
        created_at: new Date()
    }
    sinon.stub(pool,"query").resolves(createQueryResult([existingUser]))
    const compareStub = sinon.stub(bcrypt,"compare").resolves(true)
    try{
    const res = await loginUser("test@123gamil.com","password123")
     expect(res.user).to.deep.equal({
        id:1,
        name:"Test",
        email:"test@123gmail.com"
    })
    expect(res.token).to.be.a("string").and.not.empty
    expect(compareStub.calledOnceWith("password123","hashed-password")).to.equal(true)
    }catch(err){
         throw err
    }
   
 })

 it("throw 400 when password is too long", async()=>{
    let caughtError:unknown
    try{
    await loginUser("test@123gmail.com","a".repeat(73))
    } catch(err){
     caughtError = err
    }
     expect(caughtError).to.be.instanceOf(ApiError)
        expect((caughtError as ApiError).statusCode).to.equal(400)
       
 })
})
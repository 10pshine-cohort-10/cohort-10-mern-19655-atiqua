import {render, screen} from "@testing-library/react"
import Loader from "../components/Loader"

describe("Loader", ()=>{
    it("renders the loading message",()=>{
        render(<Loader />)
        expect(screen.getByText("Loading...")).toBeInTheDocument() 
    })
})
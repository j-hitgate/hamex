import { runIntegrations } from "../../hamexJS/render.js"
import { Channel } from "../../hamexJS/reactivity.js"


document.addEventListener("DOMContentLoaded", ()=> {
    new Channel("modal")
    runIntegrations("/Examples/2.Modal/")
})
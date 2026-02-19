import { $ } from "../../hamexJS/component.js"
import { State } from "../../hamexJS/reactivity.js"


export default function $counter() {
    const count = new State(0)

    return (
        $.div({ id: "counter" }, [
            $.h3(()=> `Count is ${count.v}`),
            $.button({ on_click: ()=> count.v++ }, "+"),
            $.button({ on_click: ()=> count.v-- }, "-"),
        ])
    )
}
import { $ } from "../../hamexJS/component.js"
import { State, getChannel } from "../../hamexJS/reactivity.js"


export default function $modal() {
    const content = new State({ login: "", password: "" })
    const isClosed = new State(true)

    getChannel("modal").on(formData => {
        content.v = formData
        isClosed.v = false
    })

    function closeModal() {
        isClosed.v = true
    }

    return (
        $.section({ cls: "modal", hidden:()=> isClosed.v, on_click: closeModal }, [
            $.div([
                $.h3("Form values:"),
                $.span(()=> `Login: ${content.v.login}`),
                $.span(()=> `Password: ${content.v.password}`),
                $.button({ on_click: closeModal }, "Close")
            ])
        ])
    )
}
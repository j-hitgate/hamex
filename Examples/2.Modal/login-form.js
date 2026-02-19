import { $ } from "../../hamexJS/component.js"
import { getChannel } from "../../hamexJS/reactivity.js"
import { ValueBinder } from "../../hamexJS/binders.js"


export default function $loginForm() {
    const login = new ValueBinder()
    const password = new ValueBinder()
    const chan = getChannel("modal")
    
    function onSubmit() {
        chan.emit({
            login:    login.v,
            password: password.v
        })
    }

    return (
        $.section({ cls: "form" }, [
            $.span("Login"),
            $.input({ type: "text", bind_value: login }),

            $.span("Password"),
            $.input({ type: "text", bind_value: password }),

            $.button({ on_click: onSubmit }, "Login"),
        ])
    )
}
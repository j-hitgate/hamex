import { $ } from "../../../../hamexJS/component.js"
import { ValueBinder } from "../../../../hamexJS/binders.js"
import { State } from "../../../../hamexJS/reactivity.js"


class InfoFormVM {
    constructor(user) {
        this.name  = new ValueBinder(user.name)
        this.age   = new ValueBinder(user.age)
        this.email = new ValueBinder(user.email)
        this.saveIsBlock = new State(false)
    }

    save = ()=> {
        this.saveIsBlock.v = true

        setTimeout(()=> {
            this.saveIsBlock.v = false
            alert(`Info saved:\nname: ${this.name.v}\nage: ${this.age.v}\nemail: ${this.email.v}`)
        }, 1000)
    }
}

export default function $userInfoForm(o) {
    const vm = new InfoFormVM(o)

    return (
        $.div({ cls: "block" }, [
            $.span({ cls: "label" }, "Name"),
            $.input({ type: "text", cls: "field", bind_value: vm.name }),

            $.span({ cls: "label" }, "Age"),
            $.input({ type: "text", cls: "field", bind_value: vm.age }),

            $.span({ cls: "label" }, "Email"),
            $.input({ type: "email", cls: "field", bind_value: vm.email }),

            $.button({ cls: "btn", disabled:()=> vm.saveIsBlock.v, on_click: vm.save },
                ()=> vm.saveIsBlock.v ? "Saving..." : "Save"
            )
        ])
    )
}
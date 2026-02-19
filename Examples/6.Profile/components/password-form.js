import { $ } from "../../../hamexJS/component.js"
import { ValueBinder } from "../../../hamexJS/binders.js"
import { State } from "../../../hamexJS/reactivity.js"


class PwdFormVM {
    constructor() {
        this.newPwd1 = new ValueBinder("password")
        this.newPwd2 = new ValueBinder("password")
        this.pwdIsShort    = new State(false)
        this.pwdIsNotMatch = new State(false)
        this.saveIsBlock   = new State(false)
    }

    checkPwd = ()=> {
        this.pwdIsShort.v = this.newPwd1.v.length < 6
    }

    comparePwd = ()=> {
        this.pwdIsNotMatch.v = this.newPwd1.v !== this.newPwd2.v
    }

    save = ()=> {
        if (this.newPwd1.v !== this.newPwd2.v) {
            alert("Error: passwords do not match!")
            return
        }

        this.saveIsBlock.v = true

        setTimeout(()=> {
            this.saveIsBlock.v = false
            alert(`Password saved: ${this.newPwd1.v}`)
        }, 1000)
    }
}

export default function $passwordForm() {
    const vm = new PwdFormVM()

    return (
        $.div({ cls: "block" }, [
            $.span({ cls: "label" }, "New password"),
            $.input({
                type: "text",
                cls: { type: "field", err:()=> vm.pwdIsShort.v },
                bind_value: vm.newPwd1,
                on_keyup: vm.checkPwd
            }),
            $.span({ cls: "err-label", shown:()=> vm.pwdIsShort.v },
                "Password is less than 6 symbols"
            ),

            $.span({ cls: "label" }, "Repead password"),
            $.input({
                type: "text",
                cls: { type: "field", err:()=> vm.pwdIsNotMatch.v },
                bind_value: vm.newPwd2,
                on_keyup: vm.comparePwd
            }),
            $.span({ cls: "err-label", shown:()=> vm.pwdIsNotMatch.v },
                "Passwords do not match"
            ),

            $.button({ cls: "btn", disabled:()=> vm.saveIsBlock.v, on_click: vm.save },
                ()=> vm.saveIsBlock.v ? "Saving..." : "Save"
            )
        ])
    )
}
import { $ } from "../../../hamexJS/component.js"

import $userInfoForm from "./user-info-form.js"
import $passwordForm from "./password-form.js"


export default function $profile() {
    return (
        $.section({ cls: "page" }, [
            $userInfoForm({ name: "Sam", age: 43, email: "supersam@site.com" }),
            $passwordForm(),
        ])
    )
}
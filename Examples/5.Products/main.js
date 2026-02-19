import { runIntegrations } from "../../hamexJS/render.js"
import Storage from "../../hamexJS/storage.js"


class AppStorage extends Storage {
    constructor() {
        super({
            theme:     "light",
            currency:  "$",
        }, "app-storage", 10)
    }

    toogleTheme() {
        const { theme } = this.states

        this.update("toogle_theme", null, {
            theme: theme.v == "dark" ? "light" : "dark"
        })
    }

    setCurrency(currency) {
        this.update("set_currency", currency, { currency })
    }
}

document.addEventListener("DOMContentLoaded", ()=> {
    new AppStorage()
    runIntegrations("/Examples/5.Products/components/")
})
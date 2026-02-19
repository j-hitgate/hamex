import { $ } from "../../../../hamexJS/component.js"
import { styles } from "../../../../hamexJS/styles.js"
import { getStorage } from "../../../../hamexJS/storage.js"
import { ValueBinder } from "../../../../hamexJS/binders.js"

const st = styles.import("/Examples/5.Products/components/menu/menu.css")


export default function $menu() {
    const s = getStorage("app-storage")
    const { theme, currency } = s.states
    const currField = new ValueBinder(currency.v)

    currency.on(()=> currField.v = currency.v)

    return (
        $.div({ cls: `container ${st}` }, [
            $.h3({ cls: `title ${st}` }, "Store"),
            $.div([

                $.select({
                    cls: `drop-field ${st}`,
                    bind_value: currField,
                    on_change: ()=> s.setCurrency(currField.v)
                },
                    ["$", "€", "¥", "£"].map(curr =>
                        $.option({ value: curr }, curr)
                    )
                ),
                $.button({ cls: `btn ${st}`, on_click: ()=> s.toogleTheme() },
                    ()=> theme.v == "dark" ? "☀" : "☾"
                ),
                
            ])
        ])
    )
}
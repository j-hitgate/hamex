import { $ } from "../../../../hamexJS/component.js"
import { styles } from "../../../../hamexJS/styles.js"
import { getStorage } from "../../../../hamexJS/storage.js"

const st = styles.import("/Examples/5.Products/components/items/items.css")


export default function $items() {
    const { currency } = getStorage("app-storage").states

    const items = [
        { name: "Potato",    icon: "🥔", cost: 1.00 },
        { name: "Carrots",   icon: "🥕", cost: 2.00 },
        { name: "Cucumbers", icon: "🥒", cost: 2.00 },
        { name: "Candies",   icon: "🍬", cost: 10.00 },
        { name: "Cookies",   icon: "🍪", cost: 12.00 },
        { name: "Lemon",     icon: "🍋", cost: 4.00 },
    ]

    function convert(cost) {
        switch (currency.v) {
            case "€":
                return cost * 0.8
            case "¥":
                return cost * 150
            case "£":
                return cost * 0.7
            default:
                return cost
        }
    }

    return (
        $.div({ cls: `container ${st}` },
            items.map(item =>
                $.div({ cls: `item ${st}` }, [
                    $.b({ cls: `name ${st}` },
                        item.name
                    ),
                    $.div({ cls: `img ${st}` },
                        item.icon
                    ),
                    $.span({ cls: `cost ${st}` },
                        ()=> `${convert(item.cost).toFixed(2)} ${currency.v} / kg`
                    ),
                ])
            )
        )
    )
}
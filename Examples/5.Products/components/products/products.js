import { $ } from "../../../../hamexJS/component.js"
import { styles } from "../../../../hamexJS/styles.js"
import { getStorage } from "../../../../hamexJS/storage.js"

import $menu from "../menu/menu.js"
import $items from "../items/items.js"
const st = styles.import("/Examples/5.Products/components/products/products.css")


export default function $store() {
    const { theme } = getStorage("app-storage").states

    return (
        $.section({ cls: {
            type: "container", st,
            dark:()=> theme.v == "dark"
        } }, [
            $menu(),
            $items(),
        ])
    )
}
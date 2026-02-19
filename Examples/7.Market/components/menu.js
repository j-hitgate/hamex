import { $ } from "../../../hamexJS/component.js"
import { ValueBinder } from "../../../hamexJS/binders.js"

import { router } from "./app.js"


export default function $menu() {
    const url = new ValueBinder("/products/5")
    
    return (
        $.nav([
            $.a({ href: "/" }, "Home"),
            $.a({ href: "/products" }, "Products"),
            $.a({ href: "/profile/info" }, "Info"),
            $.a({ href: "/profile/settings" }, "Settings"),
            $.a({ href: "/cart" }, "Cart"),

            $.div([
                $.input({ type: "text", bind_value: url }),
                $.button({ on_click: ()=> router.navigate(url.v) }, "Go"),
            ]),
        ])
    )
}
import { $ } from "../../../hamexJS/component.js"
import { Router, Route } from "../../../hamexJS/router.js"

import $menu from "./menu.js"


function $page(o) {
    const { name, color } = o
    return $.section({ cls: "page", style: `--color: ${color};` }, name)
}

export const router = new Router({
    home:    ()=> $page({ name: "Home", color: "35, 40, 110" }),
    mock404: ()=> $page({ name: "404", color: "130, 40, 50" }),

    middlewares:    [ ()=> console.log("Transtion through '/'") ],
    endMiddlewares: [ ()=> console.log("This is home") ],
    outMiddlewares: [ ()=> console.log("Transit to out site") ],

    routes: [
        new Route({
            path:    "/profile",
            handler: ()=> "/profile/info",

            middlewares:    [ ()=> console.log("Transtion through '/profile'") ],
            endMiddlewares: [ ()=> console.log("This is profile") ],

            routes: [
                new Route({
                    path:    ["/info", "/user/info"],
                    handler: ()=> $page({ name: "Info", color: "10, 90, 130" }),
        
                    middlewares:    [ ()=> console.log("Transtion through '/profile/info'") ],
                    endMiddlewares: [ ()=> console.log("This is info") ],
                }),
                new Route({
                    path:    "/settings",
                    handler: ()=> $page({ name: "Settings", color: "35, 115, 110" }),
        
                    middlewares:    [ ()=> console.log("Transtion through '/profile/settings'") ],
                    endMiddlewares: [ ()=> console.log("This is settings") ],
                }),
            ]
        }),
        new Route({
            path:    "/products",
            handler: ()=> $page({ name: "Products", color: "95, 40, 100" }),

            middlewares:    [ ()=> console.log("Transtion through '/products'") ],
            endMiddlewares: [ ()=> console.log("This is products") ],

            routes: [
                new Route({
                    path:    "/:id",
                    handler: ctx => $page({ name: `Product ${ctx.params.id}`, color: "180, 85, 50" }),
        
                    middlewares:    [ ctx => console.log(`Transtion through '/products/${ctx.params.id}'`) ],
                    endMiddlewares: [ ctx => console.log(`This is product ${ctx.params.id}`) ],
                }),
            ]
        }),
        new Route({
            path:    "/cart",
            handler: ()=> $page({ name: "Cart", color: "35, 115, 50" }),

            middlewares:    [ ()=> console.log("Transtion through '/cart'") ],
            endMiddlewares: [ ()=> console.log("This is cart") ],
        }),
    ],
})

export default function $app() {
    return (
        $.section({ cls: "container" }, [
            $menu(),
            router.init(),
        ])
    )
}
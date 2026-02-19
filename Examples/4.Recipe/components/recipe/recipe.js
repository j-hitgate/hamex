import { $ } from "../../../../hamexJS/component.js"
import { State } from "../../../../hamexJS/reactivity.js"
import { styles } from "../../../../hamexJS/styles.js"
import switcher from "../../../../hamexJS/switcher.js"
import { defer } from "../../../../hamexJS/async.js"

const st = styles.import("/Examples/4.Recipe/components/recipe/recipe.css")


async function fetchAuthor() {
    const author = { name: "Gurman Frank", age: 22, about: "Certified Sandwich Maker" }

    // Success
    return new Promise(resolve => setTimeout(()=> resolve(author), 2000))

    // Error
    // return new Promise((_, reject) => setTimeout(()=> reject("Some error :("), 2000))
}

export default function $recipe() {
    const isShownAuthor = new State(false)

    return (
        $.div({ cls: `container ${st}` }, [
            $.b({ cls: `title ${st}` },
                "The Sandwich Recipe"
            ),
            $.p({ cls: `content ${st}` }, `
                Take two slices of bread.
                Spread butter or mayo on one side of each slice.
                Place cheese and ham between the slices.
                Close the sandwich carefully.
            `),
            $.button({ cls: `btn ${st}`, on_click: ()=> isShownAuthor.v = !isShownAuthor.v },
                ()=> isShownAuthor.v ? "Hide author" : "Show author"
            ),
            switcher({
                key:()=> isShownAuthor.v ? "author" : "_none_",
                comps: {
                    author:()=> $.div([
                        defer({
                            fallback: ()=> $.i({ cls: `loader ${st}` }, "Loading author..."),

                            load:      "/Examples/4.Recipe/components/user-card/user-card.js",
                            data:      fetchAuthor(),
                            component: (author, $userCard)=> $userCard(author),

                            errorBanner: ()=> $.span({ cls: `err ${st}` }, "Oops, the author didn't load :("),
                            onError:     err => console.log("Loaded author error: " + err),
                        }),
                    ]),
                },
                cache: false,
            })
        ])
    )
}
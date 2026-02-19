import { $ } from "../../../../hamexJS/component.js"
import { styles } from "../../../../hamexJS/styles.js"

const st = styles.import("/Examples/4.Recipe/components/user-card/user-card.css")


export default function $userCard(o) {
    const { name, age, about } = o

    return (
        $.div({ cls: `container ${st}` }, [
            $.b({ cls: `title ${st}` }, "Author"),
            $.lu({ cls: `list ${st}` }, [
                $.li(`Name: ${name}`),
                $.li(`Age: ${age}`),
                $.li(`About: ${about}`),
            ])
        ])
    )
}
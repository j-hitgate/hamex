import { $ } from "../../../../hamexJS/component.js"
import { styles } from "../../../../hamexJS/styles.js"

const st = styles.import("/Examples/3.Todos/components/todo-item/todo-item.css")


export default function $todoItem(o) {
    const { id, text, isShown } = o

    return (
        $.div({ cls: `container ${st}` }, [
            $.div({ cls: `item ${st}`, shown:()=> isShown.v }, [
                $.b(`${id}.`),
                $.span(text)
            ]),
        ])
    )
}
import { $, range } from "../../../../hamexJS/component.js"
import collection from "../../../../hamexJS/collection.js"
import { styles } from "../../../../hamexJS/styles.js"
import { useRState, State } from "../../../../hamexJS/reactivity.js"
import { ValueBinder } from "../../../../hamexJS/binders.js"
import { useTask } from "../../../../hamexJS/async.js"

import $todoItem from "../todo-item/todo-item.js"
const st = styles.import("/Examples/3.Todos/components/todo-list/todo-list.css")


class TodoListVM {
    constructor() {
        this.filterField = new ValueBinder()
        this.filterTimer = null

        const [isFiltering, runFilter] = useTask()
        this.isFiltering = isFiltering
        this.runFilter = runFilter

        this.itemField = new ValueBinder()
        this.count = 0

        this.items = range(1000, ()=> {
            return { id: this.#genID(), text: "Some item" }
        })
        this.list = new State(this.items, false)
    }

    #genID() {
        this.count++
        return this.count
    }

    #filterItems = ()=> {
        this.filterTimer = null
        
        this.runFilter(()=> {
            const matchVal = this.filterField.v.toLowerCase()

            this.list.v = matchVal == "" ?
                this.items :
                this.items.filter(
                    item => item.text.toLowerCase().includes(matchVal)
                )
        })
    }

    onFilterKeyUp = ()=> {
        if (this.filterTimer != null)
            clearTimeout(this.filterTimer)

        this.filterTimer = setTimeout(this.#filterItems, 1000)
    }

    addItem = ()=> {
        this.items.push({ id: this.#genID(), text: this.itemField.v })
        this.itemField.v = ""
        this.list.v = this.items
    }
}

export default function $todoList() {
    const vm = new TodoListVM()

    return (
        $.section({ cls: `container ${st}` }, [
            $.h3({ cls: `title ${st}` }, "Todos"),

            $.span({ cls: `label ${st}` },
                ()=> "Filter" + (vm.isFiltering.v ? " (processing...)" : "")
            ),
            $.input({
                type: "text",
                cls: `field ${st}`,
                bind_value: vm.filterField,
                on_keyup: vm.onFilterKeyUp
            }),

            $.div({ cls: `list ${st}` },
                collection({
                    compGen: item => {
                        const [isShown, setIsShown] = useRState(false)
                        item.setIsShown = setIsShown
                        return $todoItem({ ...item, isShown })
                    },

                    key: item => item.id,
                    models: ()=> vm.list.v,

                    onVisibilityChange: (isVisible, item)=> item.setIsShown(isVisible),
                })
            ),

            $.span({ cls: `label ${st}` }, "New item"),
            $.input({
                type: "text",
                cls: `field ${st}`,
                bind_value: vm.itemField
            }),
            $.button({ cls: `btn ${st}`, on_click: vm.addItem }, "Add"),
        ])
    )
}
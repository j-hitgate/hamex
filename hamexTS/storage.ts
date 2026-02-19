import * as list from './list.js'
import { useRState, type RState } from './reactivity.js'


const storages = new Map<string, BaseStorage<any>>()

export function getStorage(name: string): BaseStorage<any> | undefined {
    return storages.get(name)
}

export function getStorageNames(): IterableIterator<string> {
    return storages.keys()
}

type HistoryNode<T> = {
    data: {
        action:  string,
        payload: string,
        model:   T,
    },
    next: HistoryNode<T> | null,
    prev: HistoryNode<T> | null,
}

export default abstract class BaseStorage<T extends {[key: string]: any}> {
    public readonly states: {[key in keyof T]: RState<T[key]>} = {} as any
    private updaters: {[key in keyof T]: (val: T[key])=> void} = {} as any

    private readonly historyMaxSize: number
    private first: HistoryNode<T>
    private last:  HistoryNode<T>
    private len:   number

    constructor(model: T, name: string, historyMaxSize: number) {
        if (storages.has(name))
            throw new Error(`storage error: storage with name ${name} is already exists`)

        storages.set(name, this)

        // Set model
        this.historyMaxSize = historyMaxSize > 0 ? historyMaxSize : 1

        const node: HistoryNode<T> = {
            data: { action: 'init', payload: 'null', model },
            next: null, prev: null
        }
        this.first = node
        this.last = node
        this.len = 1

        // Set states and updaters
        for (const [key, val] of Object.entries(model)) {
            const k = key as keyof T
            [this.states[k], this.updaters[k]] = useRState(val)
        }
    }

    private pushState(action: string, payload: any, model: T) {
        payload = JSON.stringify(payload)
        const node: HistoryNode<T> = { data: {action, payload, model}, next: null, prev: null }

        // Add node
        list.insertAfter(node, this.last)
        this.last = node
        node.next = null

        // Check and remove node
        if (this.len == this.historyMaxSize) {
            list.remove(this.first)
            this.first = this.first.next!
        }
        else this.len++
    }

    protected update(action: string, payload: any, patch: Partial<T>) {
        const model: T = {...this.last.data.model, ...patch}
        this.pushState(action, payload, model)

        for (const [key, val] of Object.entries(patch))
            this.updaters[key]!(val)
    }

    private restore(model: T) {
        for (const [key, val] of Object.entries(model))
            this.updaters[key]!(val)
    }

    back(delta = 1) {
        let node = this.last

        for (let i = 0; i < delta; i++) {
            if (!node.prev) break
            node = node.prev
            this.len--
        }
        this.last = node
        this.restore(node.data.model)
    }

    forward(delta = 1) {
        let node = this.last

        for (let i = 0; i < delta; i++) {
            if (!node.next) break
            node = node.next
            this.len++
        }
        this.last = node
        this.restore(node.data.model)
    }

    exportHistory(): string {
        const history: {action: string, payload: string, model: T}[] = new Array(this.len)
        let node = this.first

        for (let i = 0; i < this.len; i++) {
            history[i] = node.data
            node = node.next!
        }
        return JSON.stringify(history)
    }

    exportModel(): string {
        return JSON.stringify(this.last.data.model)
    }

    restoreHistory(_history: string) {
        const history: {action: string, payload: string, model: T}[] = JSON.parse(_history)

        if (!Array.isArray(history) || !history)
            throw new Error('storage error: invalid history format')

        // Reinitialize history
        this.first = { data: history[0]!, next: null, prev: null }
        this.last = this.first
        this.len = 1

        // Add other states to history
        for (let i = 1; i < history.length; i++) {
            const { action, payload, model } = history[i]!
            this.pushState(action, payload, model)
        }
        this.restore(this.last.data.model)
    }
}
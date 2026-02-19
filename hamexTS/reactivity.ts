abstract class PubSub<C extends Function> {
    protected callbacks: Set<C> = new Set()

    on(callback: C) {
        this.callbacks.add(callback)
    }

    off(callback: C) {
        this.callbacks.delete(callback)
    }
}

// Channel

const channels: Map<string, Channel<any>> = new Map()

export function getChannel(name: string): Channel<any> | undefined {
    return channels.get(name)
}

export function getChannelNames(): IterableIterator<string> {
    return channels.keys()
}

type ChanCallback<T> = (payload: T, ch: Channel<T>) => void

export class Channel<T> extends PubSub<ChanCallback<T>> {
    constructor(
        public readonly name = '',
    ) {
        super()

        if (!this.name) return

        if (channels.has(name))
            throw new Error(`channel with name ${name} is already exists`)

        channels.set(name, this)
    }

    emit(payload: T) {
        this.callbacks.forEach(cb => cb(payload, this))
    }
}

// BaseState

const stateChan = new Channel<BaseState>()

export abstract class BaseState extends PubSub<(s: BaseState)=> void> {
    protected onRead() {
        stateChan.emit(this)
    }

    protected onUpdate() {
        this.callbacks.forEach(cb => cb(this))
    }
}

export function trackStates<T>(gen: ()=> T): [Set<BaseState>, T] {
    const states = new Set<BaseState>()
    const stateHandler = (s: BaseState)=> states.add(s)

    stateChan.on(stateHandler)
    const res = gen()
    stateChan.off(stateHandler)

    return [states, res]
}

// State and RState

export class State<T> extends BaseState {
    constructor(
        private val: T,
        private isLazy = true,
    ) {super()}

    get v(): T {
        this.onRead()
        return this.val
    }

    set v(val: T) {
        if (!this.isLazy || this.val !== val) {
            this.val = val
            this.onUpdate()
        }
    }
}

export class RState<T> extends BaseState {
    constructor(
        private val: T,
        updRef: { updater?: (val: T)=> void },
        private isLazy = true,
    ) {
        super()
        updRef.updater = (val: T)=> {
            if (!this.isLazy || this.val !== val) {
                this.val = val
                this.onUpdate()
            }
        }
    }

    get v(): T {
        this.onRead()
        return this.val
    }
}

export function useRState<T>(val: T): [RState<T>, (val: T)=> void] {
    const ref: { updater?: (val: T)=> void } = {}
    const s = new RState(val, ref)
    return [s, ref.updater!]
}
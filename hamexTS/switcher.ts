import { $, type VNode } from './component.js'
import { trackStates, type BaseState } from './reactivity.js'


class Switcher {
    private node: VNode
    private key_: string
    private cache?: {[key: string]: VNode}

    constructor(
        private key: (s: BaseState | null)=> string,
        private comps: {[key: string]: ()=> VNode},
        cache:  boolean,
        dp:     BaseState[],
    ) {
        comps._none_ = ()=> $.div({ hidden: true })
        const [states, k] = dp.length > 0 ? [new Set(dp), key(null)] : trackStates(()=> key(null))

        this.key_ = k
        this.node = this.createNode(k)

        if (cache) {
            this.cache = {}
            this.cache[k] = this.node
        }

        this.node.onMount(()=> {
            states.forEach(s => s.on(this.switch))

            this.node.getParent()!.onUnmount(()=>
                states.forEach(s => s.off(this.switch))
            )
        })
    }

    private createNode(key: string): VNode {
        const fn = this.comps[key in this.comps ? key : '_default_']

        if (!fn)
            throw new Error(`switcher error: element by key ${key} not exists`)

        return fn()
    }

    private switch = (s: BaseState)=> {
        const key = this.key(s)

        if (this.key_ === key)
            return

        let node: VNode

        if (this.cache && key in this.cache)
            node = this.cache[key]!
        else {
            node = this.createNode(key)
            
            if (this.cache)
                this.cache[key] = node
        }

        this.node.replace(node, !this.cache)
        this.node = node
        this.key_ = key
    }

    getNode() {
        return this.node
    }
}

export default function switcher(o:{
    key:    (s: BaseState | null)=> string,
    comps:  {[key: string]: ()=> VNode},
    cache?: boolean,
    dp?:    BaseState[],
}): VNode {
    return new Switcher(o.key, o.comps, o.cache ?? true, o.dp ?? []).getNode()
}
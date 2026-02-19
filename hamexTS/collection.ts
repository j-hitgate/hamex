import type { VNode } from './component.js'
import { BaseState, trackStates } from './reactivity.js'


type VisibilityCallback<M> = (isVisible: boolean, model: M) => void

class Observer {
    private observer?: IntersectionObserver
    private nodes: Map<HTMLElement, VNode> = new Map()

    constructor(onVisibilityChange: VisibilityCallback<any>, root: VNode) {
        this.observer = new IntersectionObserver(
            entries => {
                for (const en of entries)
                    if (en.target instanceof HTMLElement) {
                        const node = this.nodes.get(en.target)!
                        onVisibilityChange(
                            en.isIntersecting,
                            node.data.model
                        )
                    }
            },
            { root: root.element!, threshold: 0.1 }
        )
        root.onUnmount(()=> this.disconnect())
    }

    observe(node: VNode) {
        const el = node.element!

        if (this.nodes.has(el)) return

        this.nodes.set(el, node)
        this.observer!.observe(el)
        node.onUnmount(()=> this.unobserve(node))
    }

    unobserve(node: VNode) {
        this.nodes.delete(node.element!)
        this.observer!.unobserve(node.element!)
    }

    disconnect() {
        this.nodes.clear()
        this.observer!.disconnect()
    }
}

export class Collection<M, K> {
    private root?: VNode
    private nodes: Map<K, VNode> = new Map()
    private observer?: Observer

    constructor(
        private compGen: (model: M)=> VNode,
        private key: (model: M)=> K,
        private models: ()=> M[],
        private dp: BaseState[],
        private isReorder: boolean,
        private onVisibilityChange?: VisibilityCallback<M>
    ) {}

    bind(root: VNode): VNode[] {
        this.root = root

        // Set observer

        if (this.onVisibilityChange)
            this.observer = new Observer(this.onVisibilityChange, root)

        // Get models and subscribe on states

        const [dp, models] = this.dp.length > 0 ?
            [new Set(this.dp), this.models()] :
            trackStates(this.models)
        
        this.dp = []

        root.onMount(()=> dp.forEach(s => s.on(this.update)))
        root.onUnmount(()=> dp.forEach(s => s.off(this.update)))

        // Generate nodes

        const nodes = models.map(m => {
            const node = this.createNode(m)
            this.nodes.set(node.data.key, node)
            return node
        })

        return nodes
    }

    // Changes

    private createNode(model: M): VNode {
        const node = this.compGen!(model)
        
        node.data.key   = this.key(model)
        node.data.model = model

        if (this.observer)
            node.onMount(()=> this.observer?.observe(node))

        return node
    }

    private add(models: M[]) {
        const nodes: VNode[] = new Array(models.length)

        for (let i = 0; i < models.length; i++) {
            const node = this.createNode(models[i]!)
            const key = node.data.key
            
            if (this.nodes.has(key))
                throw new Error(`collection error: element by key ${key} is already exists`)
            
            nodes[i] = node
            this.nodes.set(key, node)
        }
        this.root!.append(nodes)
    }

    private reorder(keys: K[]) {
        if (this.nodes.size < 2)
            return

        let l = 0
        let r = keys.length - 1

        let left: VNode | null = null
        let right: VNode | null = null

        while (l < r) {
            // Skip left element that are in the correct order
            let key: K = keys[l]!
            left = left ? <VNode>left.next : this.root!.firstChld()!

            if (key !== left.data.key) {
                const node: VNode = this.nodes.get(key)!
                left.insert(node)
                left = node
            }
            l++

            // Skip left element that are in the correct order
            key = keys[r]!
            right = right ? <VNode>right.prev : this.root!.lastChld()!

            if (key !== right.data.key) {
                const node: VNode = this.nodes.get(key)!
                right.insert(node, 'after')
                right = node
            }
            r--
        }
    }

    private update = ()=> {
        const models = this.models()

        const keys = models.map(this.key)
        const models_ = new Map(keys.map((key, i)=> [key, models[i]!]))

        // Add new
        const newModels: M[] = []
        
        for (const [key, model] of models_)
            if (!this.nodes.has(key))
                newModels.push(model)
            
        this.add(newModels)

        // Filter
        if (this.nodes.size > models_.size)
            for (const node of this.root!.chld())
                if (!models_.has(node.data.key)) {
                    this.nodes.delete(node.data.key)
                    node.remove()
                }

        // Reorder
        if (this.isReorder)
            this.reorder(keys)
    }
}

export default function collection<M, K>(o:{
    compGen: (model: M)=> VNode,
    key: (model: M)=> K,
    models: ()=> M[],
    dp?: BaseState[],
    isReorder?: boolean,
    onVisibilityChange?: VisibilityCallback<M>
}): Collection<M, K> {
    return new Collection(o.compGen, o.key, o.models, o.dp ?? [], o.isReorder ?? true, o.onVisibilityChange ?? undefined)
}
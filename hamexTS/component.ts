import { Collection } from './collection.js'
import * as list from './list.js'
import { trackStates, type BaseState, type State } from './reactivity.js'


// Models

export interface IBind {
    bind(node: VNode): void
}

export type Tag = keyof HTMLElementTagNameMap

export type PrimitiveFn = (...attrs: [] | [Attrs | Children] | [Attrs, Children]) => VNode

export type CompFn = (props?: {[attr: string]: any}, slots?: {[slot: string]: HTMLElement}) => VNode


export type EventCallback = <K extends keyof HTMLElementEventMap>(this: HTMLElement, ev: HTMLElementEventMap[K]) => any

export type DynAttr<T> = T | ((s: BaseState | null)=> T)

export type Styles = Partial<{[key in keyof CSSStyleDeclaration | string]: DynAttr<string | number>}>

export type ClsAttr = {[key: string]: DynAttr<string | boolean>}

export type Children = DynAttr<string> | VNode[] | Collection<any, any>

export type Attrs = {
    ref?:    Ref,
    cls?:    DynAttr<string> | ClsAttr,
    shown?:  DynAttr<boolean>,
    style?:  DynAttr<string> | Styles,
    onMount?:   ()=> void,
    onUnmount?: ()=> void,
    onConnect?: ()=> void,
    onDisconnect?: ()=> void,
    chld?:   Children,
    [event: `on_${string}`]:    EventCallback | undefined,
    [dp: `${string}_dp`]:       BaseState[],
    [data: `data_${string}`]:   DynAttr<any>,
    [binder: `bind_${string}`]: IBind,
    [attr: string]:             DynAttr<any>,
}

// Element

export function getDynVal<T>(dyn: DynAttr<T>): T {
    return typeof dyn == 'function' ? (dyn as (s: State<any> | null)=> T)(null) : dyn
}

export function findEl(selector: string): HTMLElement {
    const el = document.querySelector(selector)

    if (!(el instanceof HTMLElement))
        throw new Error(`element by "${selector}" not found`)

    return el
}

class EdgeVNode {
    readonly isEdge = true
    public next: VNode | EdgeVNode | null = null
    public prev: VNode | EdgeVNode | null = null
}

export class VNode {
    // Data
    private el?:     HTMLElement
    private tagName: string
    private _cls:    {[cl: string]: string}   = {}
    private _attrs:  {[attr: string]: string} = {}
    private _styles: {[st: string]: string}   = {}
    public  data:    {[key: string]: any}     = {}
    
    // Children
    private first: EdgeVNode  = new EdgeVNode()
    private last:  EdgeVNode  = new EdgeVNode()

    // Self position
    readonly isEdge = false
    public   next: VNode | EdgeVNode = new EdgeVNode()
    public   prev: VNode | EdgeVNode = new EdgeVNode()
    private  parent: VNode | null = null

    // Mounting
    private onMountCbs:   (()=> void)[] = []
    private onUnmountCbs: (()=> void)[] = []

    constructor(
        private target: Tag | HTMLElement,
        private attrs: Attrs,
    ) {
        // Init children list
        list.insertBefore(this.first, this.last)
        
        // Children
        const chld = attrs.chld
        let chldList: VNode[] | null = null

        if (Array.isArray(chld))
            chldList = chld
        else if (chld instanceof Collection)
            chldList = chld.bind(this)

        if (chldList != null) {
            chldList.forEach(c => this.appendV(c))
            delete attrs.chld
        }

        // Set tag name
        this.tagName = typeof target == 'string' ?
            target.toUpperCase() :
            target.tagName
    }

    // Set attrs on element

    private setAttr(key: string, val: any) {
        const valStr = String(val)
    
        if (this._attrs[key] === valStr)
            return
    
        this._attrs[key] = valStr
    
        if (typeof val == 'boolean')
            val ? this.el!.setAttribute(key, '') :
                  this.el!.removeAttribute(key)
        else
            this.el!.setAttribute(key, valStr)
    }
    
    private setStyle(key: any, val: any) {
        val = String(val)

        if (this._styles[key] === val)
            return
    
        if (!val) {
            delete this._styles[key]
            this.el!.style.removeProperty(key)
        }
        else {
            this._styles[key] = val
    
            if (key[0] == '-')
                this.el!.style.setProperty(key, val)
            else
                this.el!.style[key] = val
        }
    }
    
    private setCls(key: string, cls: string | boolean) {
        if (typeof cls == 'boolean')
            cls = cls ? key : ''

        if (this._cls[key] === cls)
            return
    
        if (this._cls[key])
            this.el!.classList.remove(this._cls[key])

        this._cls[key] = cls

        if (cls)
            this.el!.classList.add(cls)
    }

    private setDynAttr(keyDp: `${string}_dp`, updFn: (s: BaseState | null)=> void) {
        let dp: Set<BaseState>

        if (keyDp in this.attrs) {
            dp = new Set(this.attrs[keyDp]!)
            updFn(null)
        }
        else [dp] = trackStates(()=> updFn(null))

        dp.forEach(s => s.on(updFn))
        this.onUnmount(()=> dp.forEach(s => s.off(updFn)))
    }

    private setClasses(cls: ClsAttr) {
        for (const [key, cl] of Object.entries(cls))
            if (typeof cl == 'function')
                this.setDynAttr(`cls_${key}_dp`, s => this.setCls(key, cl(s)))
            else
                this.setCls(key, cl)
    }

    private setStyles(styles: Styles) {
        for (const [key, st] of Object.entries(styles))
            if (typeof st == 'function')
                this.setDynAttr(`style_${key}_dp`, s => this.setStyle(key, st(s)))
            else
                this.setStyle(key, st)
    }

    private updateEl(key: string, val: any) {
        switch (key) {
            case 'cls':
                this.setAttr('class', val)
                break

            case 'shown':
                this.setAttr('hidden', !val)
                break
            
            case 'chld':
                this.el!.textContent = val
                break

            default:
                if (key.startsWith('data_'))
                    this.el!.dataset[key.substring(5)] = String(val)
                else
                    this.setAttr(key, val)
        }
    }

    private setEl(el: HTMLElement) {
        this.el = el

        for (const [key, val] of Object.entries(this.attrs)) {
            // Depens
            if (key == 'dp' || key.endsWith('_dp'))
                continue

            // Mount
            else if (key == 'onMount')
                this.onMount(val)

            // Unmount
            else if (key == 'onUnmount')
                this.onUnmount(val)

            // Event
            else if (key.startsWith('on_'))
                val && el.addEventListener(key.substring(3), <EventCallback>val)

            else if (typeof val == 'object') {
                // Classes
                if (key == 'cls')
                    this.setClasses(<ClsAttr>val)

                // Styles
                else if (key == 'style')
                    this.setStyles(<Styles>val)
    
                // Binder
                else if (key.startsWith('bind_'))
                    (<IBind>val).bind(this)
            }
            // Dynamic attr
            else if (typeof val == 'function')
                this.setDynAttr(`${key}_dp`, s => this.updateEl(key, val(s)))
            
            // Static attr
            else this.updateEl(key, val)
        }

        this.attrs = {}
    }

    // Children

    firstChld(): VNode | null {
        const node = this.first.next!
        return node.isEdge ? null : node
    }

    lastChld(): VNode | null {
        const node = this.last.prev!
        return node.isEdge ? null : node
    }

    *chld(): Generator<VNode, void, any> {
        let node = this.first.next!

        while (!node.isEdge) {
            yield node
            node = node.next
        }
    }

    // Realizing

    get element(): HTMLElement | undefined {
        return this.el
    }

    getParent(): VNode | null {
        return this.parent
    }

    private materialize(): HTMLElement {
        if (this.el)
            return this.el

        const el = typeof this.target == 'string' ?
            document.createElement(this.target) :
            this.target

        this.target = <any>el.tagName.toLowerCase()
        this.setEl(el)

        const f = document.createDocumentFragment()

        for (const node of this.chld())
            f.appendChild(node.materialize())

        el.appendChild(f)
        return el
    }

    integrate(marker: HTMLElement | string) {
        if (typeof marker == 'string')
            marker = findEl(marker)

        marker.parentElement!.insertBefore(this.materialize(), marker)
        marker.remove()

        this.mount()
    }

    hydrate(root: HTMLElement | string) {
        if (typeof root == 'string')
            root = findEl(root)

        if (this.el) {
            if (root == this.el)
                return

            throw new Error('hydrate error: VNode is already materialized/hydrated')
        }

        // Filter real children and compare it with VNodes

        if (root.tagName.toUpperCase() != this.tagName) {
            this.integrate(root)
            return
        }

        const chld: HTMLElement[] = []
        let node = this.first.next!

        for (const c of root.children) {
            if (!(c instanceof HTMLElement &&
                c.dataset.hPass === undefined &&
                c.dataset.iComp === undefined
            ))
                continue

            if (node.isEdge) {
                console.warn('hydrate: fewer children were expected')
                this.integrate(root)
                return
            }

            if (!c.dataset.hEvent)
                chld.push(c)
            
            node = node.next
        }

        if (!node.isEdge) {
            console.warn('hydrate: more children were expected')
            this.integrate(root)
            return
        }

        // Hydration
        
        this.setEl(root)
        node = <VNode>this.first.next!

        for (const c of chld) {
            node.hydrate(c)
            node = <VNode>node.next!
        }
        this.mount()
        this.target = <any>root.tagName.toLowerCase()

        root.removeAttribute('data-h-event')
        root.removeAttribute('data-h-comp')
        root.removeAttribute('data-h-attrs')
    }

    // Mounting / Unmounting

    onMount(callback: ()=> void) {
        this.onMountCbs.push(callback)
    }

    private mount() {
        this.onMountCbs.forEach(cb => cb())
        this.onMountCbs = []

        for (const node of this.chld())
            node.mount()
    }

    onUnmount(callback: ()=> void) {
        this.onUnmountCbs.push(callback)
    }

    private unmount() {
        this.onUnmountCbs.forEach(cb => cb())
        this.onUnmountCbs = []

        for (const node of this.chld())
            node.unmount()
    }

    // DOM operations

    remove(isUnmount = true) {
        list.remove(this)

        if (isUnmount)
            this.parent = null

        if (this.el) {
            this.el.remove()
            
            if (isUnmount)
                this.unmount()
        }
    }

    private appendV(node: VNode) {
        list.insertBefore(node, this.last)
        node.parent = this
    }

    append(nodes: VNode | VNode[]) {
        if (!Array.isArray(nodes))
            nodes = [nodes]

        for (const node of nodes) {
            const isMount = !node.parent
            
            if (!isMount)
                list.remove(node)
                    
            this.appendV(node)

            if (this.el) {
                this.el.appendChild(node.materialize())
                
                if (isMount)
                    node.mount()
            }
        }
    }

    insert(node: VNode, place: 'before' | 'after' = 'before') {
        if (!this.parent)
            throw new Error('insert error: VNode dont has parent')

        // Add virtual

        const isMount = !node.parent

        if (!isMount)
            list.remove(node)

        place == 'before' ?
            list.insertBefore(node, this) :
            list.insertAfter(node, this)

        node.parent = this.parent
        
        if (!this.el)
            return
        
        // Add physically

        const parent = this.el.parentElement!
        const el = node.materialize()

        if (place == 'before')
            parent.insertBefore(el, this.el)
        else
            node.next.isEdge ?
                parent.appendChild(el) :
                parent.insertBefore(el, node.next.el!)
        
        if (isMount)
            node.mount()
    }

    replace(node: VNode, isUnmount = true) {
        this.insert(node)
        this.remove(isUnmount)
    }
}

function getAttrs(opts: [] | [Attrs | Children] | [Attrs, Children]): Attrs {
    if (opts.length == 1)
        return opts[0].constructor === Object ? <Attrs>opts[0] : { chld: <Children>opts[0] }

    if (opts.length == 2) {
        const [attrs, chld] = opts
        attrs.chld = chld
        return attrs
    }

    return {}
}

export const $ = new Proxy<{[K in Tag]: PrimitiveFn}>({} as any, {
    get(_, tag: Tag): PrimitiveFn {
        return (...opts: [] | [Attrs | Children] | [Attrs, Children]): VNode =>
            new VNode(tag, getAttrs(opts))
    }
})

export function slot(target: string | HTMLElement, ...opts: [] | [Attrs | Children] | [Attrs, Children]): VNode {
    if (typeof target == 'string')
        target = findEl(target)

    return new VNode(target, getAttrs(opts))
}

// Tools

export class Ref implements IBind {
    private node?: VNode
    
    bind(node: VNode) { this.node = node }

    get(): HTMLElement | undefined {
        return this.node?.element
    }
}

export function range<T>(len: number, gen: (i: number)=> T): T[] {
    const result: T[] = new Array(len)

    for (let i = 0; i < len; i++)
        result[i] = gen(i)

    return result
}
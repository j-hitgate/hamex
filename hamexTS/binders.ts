import type { IBind, VNode } from './component.js'


export class ValueBinder implements IBind {
    private el?: HTMLInputElement | HTMLTextAreaElement
    
    constructor(
        private initVal = '',
    ) {}

    bind(node: VNode) {
        this.el = <HTMLInputElement | HTMLTextAreaElement>node.element

        if (this.initVal)
            this.v = this.initVal
    }

    get v(): string{
        return this.el?.value ?? this.initVal
    }

    set v(val: string) {
        if (this.el)
            this.el.value = val
        else
            this.initVal = val
    }
}

export class CheckedBinder implements IBind {
    private el?: HTMLInputElement
    
    constructor(
        private initVal = false,
    ) {}

    bind(node: VNode) {
        this.el = <HTMLInputElement>node.element

        if (this.initVal)
            this.v = this.initVal
    }

    get v(): boolean {
        return this.el?.checked ?? this.initVal
    }

    set v(val: boolean) {
        if (this.el)
            this.el.checked = val
        else
            this.initVal = val
    }
}
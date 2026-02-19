import type { VNode } from './component.js'


let context: any = undefined

export function withContext(ctx: any, component: ()=> VNode): VNode {
    const memo = context
    
    context = ctx
    const node = component()

    context = memo
    return node
}

export function getContext<T>(): T {
    return context
}
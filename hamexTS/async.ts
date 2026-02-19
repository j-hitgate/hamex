import type { VNode, CompFn } from './component.js'
import { useRState, type RState } from './reactivity.js'


export function defer<T>(o:{
    fallback:     ()=> VNode,
    load?:        string,
    data?:        Promise<T>,
    component:    (data: T | undefined, component: CompFn | undefined)=> VNode,
    errorBanner?: (err: any)=> VNode,
    onError?:     (err: any)=> void,
}): VNode {
    const fb = o.fallback()

    fb.onMount(async ()=> {
        try {
            const component  = o.load ? (await import(o.load)).default : undefined
            const data = await o.data

            fb.replace(o.component(data, component))
        }
        catch (err) {
            if (o.errorBanner)
                fb.replace(o.errorBanner(err))
            
            o.onError?.(err)
        }
    })

    return fb
}

export function useTask(): [RState<boolean>, (task: (()=> void) | Promise<any>, catch_?: (err: any)=> void)=> void] {
    const [isPending, setIsPending] = useRState(false)
    let tasks = 0

    return [
        isPending,
        (task: (()=> void) | Promise<any>, catch_?: (err: any)=> void)=> {
            tasks++
            setIsPending(true)

            if (typeof task == 'function')
                setTimeout(()=> {
                    try {
                        task()
                    } catch (err) {
                        catch_?.(err)
                    } finally {
                        tasks--
                        if (tasks == 0) setIsPending(false)
                    }
                }, 0)

            else {
                if (catch_)
                    task.catch(catch_)
                
                task.finally(()=> {
                    tasks--
                    if (tasks == 0) setIsPending(false)
                })
            }
        }
    ]
}
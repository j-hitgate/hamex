import type { CompFn, VNode } from './component.js'


// Hidration

// data-h-event: event
// data-h-comp:  string
// data-h-attrs: {}

export async function hydrate(root: HTMLElement, folder = '') {
    const comp = root.dataset.hComp ?? ''
    const fn: CompFn = (await import(folder + comp)).default

    if (!fn)
        throw new Error(`hydration error: component by path "${comp}" not found`)

    const a = root.dataset.hAttrs
    fn(a ? JSON.parse(a) : {}).hydrate(root)
}

export function runHydrations(path = '') {
    const elements = document.body.querySelectorAll('[data-h-event]')

    for (const el of elements) {
        if (!(el instanceof HTMLElement))
            continue

        const event = el.dataset.hEvent!

        if (!event || event == 'now')
            hydrate(el, path)
        else {
            let isHydrated = false

            const callback = () => {
                if (!isHydrated)
                    hydrate(el, path)

                isHydrated = true
                el.removeEventListener(event, callback)
            }
            el.addEventListener(event, callback)
        }
    }
}

// Integration

// data-i-comp:  string
// data-i-attrs: {}
// data-i-slot   string

export async function markerToVNode(el: HTMLElement, folder = ''): Promise<VNode> {
    // Create component

    const comp = el.dataset.iComp!
    const path = comp == 'Console' ? './console.js' : folder + comp
    const fn: CompFn = (await import(path)).default

    if (!fn)
        throw new Error(`component by path "${comp}" not found`)

    // Get slots

    const slots: {[slot: string]: HTMLElement} = {}

    for (const c of el.children)
        if (c instanceof HTMLElement && c.dataset.iSlot)
            slots[c.dataset.iSlot] = c

    // Create component

    const a = el.dataset.iAttrs
    return fn(a ? JSON.parse(a) : {}, slots)
}

export async function runIntegrations(folder = '') {
    const elements = document.body.querySelectorAll('[data-i-comp]')

    for (const el of elements)
        if (el instanceof HTMLElement && el.dataset.iComp)
            try {
                (await markerToVNode(el, folder)).integrate(el)
            }
            catch(err) {
                console.error("integration error:", err)
            }
}
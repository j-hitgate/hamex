import { $, type VNode } from './component.js'
import { getChannel, getChannelNames, State } from './reactivity.js'
import { ValueBinder } from './binders.js'
import { styles } from './styles.js'
import { getStorage, getStorageNames } from './storage.js'
import { markerToVNode } from './render.js'


type Tab = 'chan' | 'storage' | 'render'

// Channel

class ChannelTabState {
    public chan      = new ValueBinder()
    public chanErr   = new State('')
    public script    = new ValueBinder()
    public scriptErr = new State('')

    runScript = ()=> {
        this.chanErr.v = ''
        this.scriptErr.v = ''

        const chan = getChannel(this.chan.v)
        const script = this.script.v

        if (!chan) {
            this.chanErr.v = 'Channel with this name not exists'
            return
        }

        try {
            const fn = new Function('chan', script)
            fn(chan)
        } catch (err) {
            this.scriptErr.v = 'Runtime error: ' + err
        }
    }
}

function $channelTab(o:{ tab: State<Tab>, styleCls: string }): VNode {
    const st = o.styleCls
    const s = new ChannelTabState()
    const channels = Array.from(getChannelNames())

    return (
        $.div({ cls: `tab-view ${st}`, shown:()=> o.tab.v == 'chan' }, [
            // Name
            $.span({ cls: `label ${st}` }, 'Channel'),

            $.select({ cls: `field ${st}`, bind_value: s.chan },
                channels.map(ch =>
                    $.option({ value: ch }, ch)
                )
            ),

            $.span({ cls: `err ${st}`, hidden:()=> s.chanErr.v == '' },
                ()=> s.chanErr.v
            ),

            // Script
            $.span({ cls: `label ${st}` }, 'Script'),

            $.textarea({
                cls: `field ${st}`,
                placeholder: 'chan.emit("hello!")',
                rows: 5,
                bind_value: s.script,
            }),

            $.span({ cls: `err ${st}`, hidden:()=> s.scriptErr.v == '' },
                ()=> s.scriptErr.v
            ),

            // Run
            $.button({ cls: `btn ${st}`, on_click: s.runScript }, 'Run')
        ])
    )
}

// Storage

class StorageTabState {
    public stor    = new ValueBinder()
    public storErr = new State('')

    public history = new ValueBinder('[none]')

    public script    = new ValueBinder()
    public scriptErr = new State('')

    refreshHistory = ()=> {
        const stor = getStorage(this.stor.v)!

        if (stor)
            this.history.v = stor.exportHistory().replaceAll('}},', '}},\n')
    }

    runScript = ()=> {
        this.storErr.v = ''
        this.scriptErr.v = ''

        const stor = getStorage(this.stor.v)
        const script = this.script.v

        if (!stor) {
            this.storErr.v = 'Storage with this name not exists'
            return
        }

        try {
            const fn = new Function('stor', script)
            fn(stor)
            this.history.v = stor.exportHistory().replaceAll('}},', '}},\n')
        } catch (err) {
            this.scriptErr.v = 'Runtime error: ' + err
        }
    }

    back = ()=> {
        getStorage(this.stor.v)?.back()
    }

    forward = ()=> {
        getStorage(this.stor.v)?.forward()
    }
}

function $storageTab(o:{ tab: State<Tab>, styleCls: string }) {
    const st = o.styleCls
    const s = new StorageTabState()
    const storages = Array.from(getStorageNames())

    return (
        $.div({ cls: `tab-view ${st}`, shown:()=> o.tab.v == 'storage' }, [
            // Name
            $.span({ cls: `label ${st}` }, 'Storage'),

            $.select({
                cls: `field ${st}`,
                bind_value: s.stor,
                on_change: s.refreshHistory
            },
                storages.map(stor =>
                    $.option({ value: stor }, stor)
                )
            ),

            $.span({ cls: `err ${st}`, hidden:()=> s.storErr.v == '' },
                ()=> s.storErr.v
            ),

            // History
            $.span({ cls: `label ${st}` }, 'History'),

            $.textarea({
                cls: `field ${st}`,
                rows: 5,
                readonly: true,
                bind_value: s.history,
            }),
            $.button({ cls: `btn ${st}`, on_click: s.refreshHistory }, 'Refresh'),

            // Script
            $.span({ cls: `label ${st}` }, 'Script'),

            $.textarea({
                cls: `field ${st}`,
                placeholder: 'stor.action(payload)\nstor.back(3)',
                rows: 5,
                bind_value: s.script,
            }),

            $.span({ cls: `err ${st}`, hidden:()=> s.scriptErr.v == '' },
                ()=> s.scriptErr.v
            ),

            // Run
            $.button({ cls: `btn ${st}`, on_click: s.runScript }, 'Run'),

            // Traveling
            $.span({ cls: `label ${st}` }, 'Traveling'),

            $.div({ cls: `panel ${st}` }, [
                $.button({ cls: `btn ${st}`, on_click: s.back }, 'Back'),
                $.button({ cls: `btn ${st}`, on_click: s.forward }, 'Forward'),
            ]),
        ])
    )
}

// Render

class RenderTabState {
    public marker       = new ValueBinder('<div data-i-comp="component.js"></div>')
    public markerErr    = new State('')
    public renderedHtml = new ValueBinder()

    render = ()=> {
        const div = document.createElement('div')
        div.innerHTML = this.marker.v
        const marker = <HTMLElement>div.firstChild

        markerToVNode(marker)
            .then(node => {
                node.integrate(marker)
                this.renderedHtml.v = div.innerHTML.replaceAll('>', '>\n').replaceAll('<', '\n<')
                this.markerErr.v = ''
            })
            .catch(err => this.markerErr.v = 'Marker render error: ' + err)
    }
}

function $renderTab(o:{ tab: State<Tab>, styleCls: string }): VNode {
    const st = o.styleCls
    const s = new RenderTabState()

    return (
        $.div({ cls: `tab-view ${st}`, shown:()=> o.tab.v == 'render' }, [
            // Marker
            $.span({ cls: `label ${st}` }, 'Marker'),

            $.textarea({
                cls: `field ${st}`,
                rows: 5,
                bind_value: s.marker,
            }),

            $.span({ cls: `err ${st}`, hidden:()=> s.markerErr.v == '' },
                ()=> s.markerErr.v,
            ),

            // Rendered marker
            $.span({ cls: `label ${st}` }, 'Rendered marker'),

            $.textarea({
                cls: `field ${st}`,
                rows: 7,
                readonly: true,
                bind_value: s.renderedHtml,
            }),

            // Render
            $.button({ cls: `btn ${st}`, on_click: s.render }, 'Render')
        ])
    )
}

// Console

class ConsoleState {
    public tab = new State<Tab>('chan')
    public isMin = new State(false)

    setTab(tab: Tab) {
        this.tab.v = tab
    }

    onMinimize = ()=> {
        this.isMin.v = !this.isMin.v
    }
}

export default function $console(): VNode {
    const s = new ConsoleState()

    const tabs: [Tab, string][] = [
        ['chan',    'Channel'],
        ['storage', 'Store'  ],
        ['render',  'Render' ],
    ]

    return (
        $.div({ cls: { type: 'container', st, min:()=> s.isMin.v } }, [
            // title
            $.span({ cls: `title ${st}`, on_click: s.onMinimize },
                'Hamex console'
            ),

            // Tabs
            $.div({ cls: `tabs ${st}` },
                tabs.map(([key, label]) =>
                    $.div({
                        cls: { type: 'tab', st, active:()=> s.tab.v == key },
                        on_click: ()=> s.setTab(key),
                    },
                        label
                    )
                ),
            ),

            $channelTab({ tab: s.tab, styleCls: st }),
            $storageTab({ tab: s.tab, styleCls: st }),
            $renderTab({ tab: s.tab, styleCls: st }),
        ])
    )
}

// Styles

const st = styles.add(/* css */`
#c.container {
    --accent: 250, 75, 65;
    font-family: Arial, Helvetica, sans-serif;
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    left: 1rem;
    top: 1rem;
    min-width: 12rem;
    border: 1px solid silver;
    border-radius: 1rem;
    background-color: white;
    box-shadow: 0 20px 30px rgba(0, 0, 0, 0.1);
    padding: 1rem;
    overflow: hidden;
    height: fit-content;
    transition: 1s ease-out;
    z-index: 1000;
}

#c.container.min {
    height: 1.2rem;
}

#c.title {
    color: rgb(var(--accent));
    font-weight: bold;
    cursor: pointer;
}

#c.tabs {
    display: flex;
    margin-top: 1rem;
}

#c.tab {
    flex: 1;
    padding: 0.4rem 0;
    border-radius: 0.5rem;
    text-align: center;
    font-size: 0.8rem;
    cursor: pointer;
}

#c.tab.active {
    background-color: whitesmoke;
}

#c.tab-view {
    display: flex;
    flex-direction: column;
}

#c.panel {
    display: flex;
}

#c.panel > *:not(:last-child) {
    margin-right: 1rem;
}

#c.label {
    color: silver;
    margin: 1rem 0 0.4rem 0.5rem;
    font-size: 0.8rem;
}

#c.err {
    margin-top: 0.5rem;
    color: red;
    font-size: 0.8rem;
}

#c.field {
    border: 1px solid silver;
    outline: none;
    border-radius: 0.5rem;
    padding: 0.4rem;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}

#c.btn {
    cursor: pointer;
    width: fit-content;
    margin-top: 0.5rem;
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 0.5rem;
    color: white;
    background-color: rgb(var(--accent));
    font-weight: bold;
    transition: 0.1s ease-out;
}

#c.btn:active {
    transform: scale(0.9);
}
`)
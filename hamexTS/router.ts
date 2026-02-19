import type { VNode } from './component.js'
import { Channel } from './reactivity.js'


type Context = {
    readonly path: string,
    readonly from: string,
    query:  {[key: string]: string},
    params: {[key: string]: string},
    readonly hash: string,
    [key: string]: any,
}

type RouteResult = VNode | string | '404' | 'back'

type RouteHandler = (ctx: Context, state: {[key: string]: any})=> VNode

type Middleware = (ctx: Context)=> void | string | '404' | 'back'

// Routes

export class Route {
    private paths:   string[][] = []
    private handler: RouteHandler
    private mws:     Middleware[]
    private endMws:  Middleware[]
    private routes:  Route[]

    constructor(o:{
        path:            string | string[],
        handler:         RouteHandler,
        middlewares?:    Middleware[],
        endMiddlewares?: Middleware[],
        routes?:         Route[],
    }) {
        const paths = Array.isArray(o.path) ? o.path : [o.path]

        for (const p of paths)
            this.paths.push(p == '/' ? [] : p.split('/').slice(1))

        this.handler = o.handler
        this.mws     = o.middlewares ?? []
        this.endMws  = o.endMiddlewares ?? []
        this.routes  = o.routes ?? []
    }

    add(o:{
        routes?:         Route[],
        middlewares?:    Middleware[],
        endMiddlewares?: Middleware[],
    }) {
        if (o.routes)         o.routes.forEach(r => this.routes.push(r))
        if (o.middlewares)    o.middlewares.forEach(mw => this.mws.push(mw))
        if (o.endMiddlewares) o.endMiddlewares.forEach(mw => this.endMws.push(mw))
    }

    private match(path: string[], start: number): [number, {[key: string]: string}] {
        A:
        for (const p of this.paths) {
            if (p.length > path.length - start)
                continue A

            const params: {[key: string]: string} = {}
            let i = start

            for (const f of p) {
                if (f[0] == ':')
                    params[f.substring(1)] = path[i]!

                else if (f != path[i])
                    continue A

                i++
            }
            return [i, params]
        }
        return [-1, {}]
    }

    recognize(path: string[], start: number, ctx: Context): [boolean, RouteResult] {
        const [i, params] = this.match(path, start)

        // if not match
        if (i == -1)
            return [false, '']

        // Set params to ctx
        for (const [key, val] of Object.entries(params))
            ctx.params[key] = val

        // run middlewares
        for (const mw of this.mws) {
            const res = mw(ctx)

            if (res)
                return [true, res]
        }
        
        // if complete match
        if (i == path.length) {
            for (const mw of this.endMws) {
                const res = mw(ctx)

                if (res)
                    return [true, res]
            }
            return [true, this.handler(ctx, window.history.state.state)]
        }

        // if partial match
        for (const r of this.routes) {
            const [isMatch, res] = r.recognize(path, i, ctx)

            if (isMatch)
                return [true, res]
        }
        return [true, '404']
    }
}

export class Router {
    private currNode?: VNode
    private ctx?:      Context

    private route:   Route
    private mock404: (ctx: Context)=> VNode
    private outMws:  ((ctx: Context)=> string | 'back')[]
    
    readonly channel: Channel<Context> = new Channel('router')
    
    constructor(o:{
        home:    RouteHandler,
        mock404: (ctx: Context)=> VNode,
        middlewares?:    Middleware[],
        endMiddlewares?: Middleware[],
        outMiddlewares?: ((ctx: Context)=> string | 'back')[],
        routes?: Route[],
        linkInterception?: boolean,
    }) {
        this.mock404 = o.mock404
        this.outMws  = o.outMiddlewares ?? []
        this.route   = new Route({ path: '/', handler: o.home, ...o })

        if (o.linkInterception ?? true)
            document.addEventListener('click', this.linksInterceptor)
        
        window.addEventListener('popstate', this.handleLocation)
    }

    init(): VNode {
        this.navigate(null, true)
        this.currNode!.onMount(()=> this.channel.emit(this.ctx!))
        return this.currNode!
    }

    get context(): Context | undefined {
        return this.ctx
    }

    private linksInterceptor = (e: MouseEvent)=> {
        if (!(e.target instanceof Element))
            return

        const link = e.target.closest('a')
        if (!link) return
        
        const href = link.getAttribute('href')
        if (!href) return
        
        e.preventDefault()
        this.navigate(href)
    }
    
    private parseQuery(query: string): {[key: string]: string} {
        if (!query) return {}

        const params: {[key: string]: string} = {}
        const pairs = query.substring(1).split('&')

        for (const pair of pairs) {
            const [key, val] = pair.split('=')

            if (key)
                params[key] = val ?? ''
        }
        return params
    }

    private execute(res: RouteResult, ctx: Context) {
        if (typeof res == 'string') {
            if (res == 'back') {
                this.go(-1)
                return
            }

            if (res == '404')
                res = this.mock404(ctx)

            else {
                this.navigate(res, true)
                return
            }
        }
        
        if (!this.currNode)
            this.currNode = res
        else {   
            this.currNode.replace(res)
            this.currNode = res

            this.channel.emit(ctx)
            window.scrollTo({ top: window.history.state.scrollTop })
        }
    }

    private handleLocation = ()=> {
        const ctx: Context = {
            path:   window.location.pathname,
            from:   this.ctx?.path ?? '',
            params: {},
            query:  this.parseQuery(window.location.search),
            hash:   location.hash,
        }
        this.ctx = ctx
        
        if (ctx.path == ctx.from) {
            this.channel.emit(ctx)
            return
        }

        const path = ctx.path == '/' ? [] : ctx.path.split('/').slice(1)

        const [isMatch, res] = this.route.recognize(path, 0, ctx)

        this.execute(isMatch ? res : '404', ctx)
    }

    private formatPath(path: string): string {
        if (path.startsWith('./'))
            return this.ctx!.path + path.substring(1)

        if (!path.startsWith('..'))
            return path

        const currPath = this.ctx!.path.split('/').slice(1)
        const newPath = path.split('/')
        let i = currPath.length, j = 0

        for (const f of newPath)
            if (f == '..') {
                i--
                j++
            }
            else break

        if (i <= 0)
            throw new Error('invalid path: ' + path)

        if (j == newPath.length)
            return '/' + currPath.slice(0, i).join('/')

        return `/${currPath.slice(0, i).join('/')}/${newPath.slice(j).join('/')}`
    }

    // Navigation

    navigate(path: string | null, replace = false) {
        if (path !== null) {
            path = this.formatPath(path)
            window.history.state.scrollTop = window.scrollY

            // if outside path
            if (path[0] != '/') {
                const ctx: Context = {
                    path:   path,
                    from:   this.ctx!.path,
                    params: {},
                    query:  {},
                    hash:   '',
                }
        
                for (const mw of this.outMws) {
                    const res = mw(ctx)
        
                    if (res) {
                        this.execute(res, ctx)
                        return
                    }
                }
                window.location.href = path
                return
            }
        }

        const state = { scrollTop: 0, state: {} }

        if (replace)
            window.history.replaceState(state, '', path)
        else
            window.history.pushState(state, '', path)

        this.handleLocation()
    }
        
    go(delta: number) {
        window.history.state.scrollTop = window.scrollY
        window.history.go(delta)
        this.handleLocation()
    }
}
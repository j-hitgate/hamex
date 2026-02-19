![Logo](logo.svg)

# __Hamex__ – a lightweight solution to heavy problems

__Hamex__ is a lightweight JavaScript/TypeScript library for building fast, reactive, and scalable web applications.

The library focuses on:
- Performance;
- Simplicity and predictability;
- Flexibility for any task and scale;
- Freedom from compilers and external dependencies.

### 🚀 Quick start with a counter example

1. Clone/download the repository;
2. Copy the "hamexJS" folder into your project;
3. Import only the ES modules you need;
4. Enjoy development!

```html
<!DOCTYPE html>
<html>
<body>
    <span>This is interactive component in static HTML:</span>
    <div id="counter"></div>

    <script type="module">

        import { $ } from "./hamexJS/component.js"
        import { State } from "./hamexJS/reactivity.js"

        function $counter() {
            const count = new State(0)

            return (
                $.div([
                    $.span(()=> `Count is ${count.v}`),
                    $.button({ on_click: ()=> count.v++ }, "+"),
                    $.button({ on_click: ()=> count.v-- }, "-"),
                ])
            )
        }

        document.addEventListener("DOMContentLoaded", ()=> {
            $counter().integrate("#counter")
        })

    </script>
</body>
</html>
```

## Why Hamex?

### 🍃 Dependency freedom

Hamex uses __only vanilla JavaScript capabilities__, without a compiler, Node, Babel, or other dependencies. This makes the library behavior predictable and explicit.

You can be sure that exactly what you wrote is what gets executed, giving you full control over development.

### 🎯 Granular reactivity

When state updates, Hamex changes only the DOM parts that actually depend on that state. No Virtual DOM and no unnecessary operations.

### ✏️ HTML-like markup

UI composition can be described as declaratively as HTML markup.

```html
// In HTML

<section class="login-form">

    <span>Login</span>
    <input type="text">

    <span>Password</span>
    <input type="password">

    <button onclick="login()">Login</button>

</section>
```

```js
// In Hamex

$.section({ cls: "login-form" }, [

    $.span("Login"),
    $.input({ type: "text" }),

    $.span("Password"),
    $.input({ type: "password" }),

    $.button({ on_click: ()=> login() }, "Login"),

])
```

### 🚀 Low learning curve

__If you know JavaScript, you already know 80% of Hamex!__

Simple syntax and a minimalist API are designed for easy adoption and efficient use.

No complex mental models, no special usage rules, no hidden behavior.

It's a tool you can simply pick up and start building with.

### 🚦 Render priorities

Hamex allows you to set component render priorities:
- Delay rendering of components that require additional data loading;
- Execute heavy operations asynchronously without blocking the UI;
- Trigger-based hydration enables lazy loading of components, improving time-to-interactive.

### 📞 Simple cross-component communication

In Hamex, even components from different subtrees can easily communicate via:
- channels;
- global states;
- storages.

Without prop drilling, complex contexts, or unsafe teleports.

### ✨ Scoped CSS classes without a compiler

Hamex allows assigning styles to specific components without affecting the rest of the application.

### 🔀 Component approach with any backend

In Hamex, you can __combine components with static HTML__ to create interactive islands. The server only needs to return an HTML document with markers, and the library will replace them with the appropriate components.

This approach __does not limit SEO and allows using any backend__, not just Node. It also lets you start by integrating small widgets into your application and scale up to a full SPA when needed.

```html
<!DOCTYPE html>
<html>
<body>
    <h1>My post</h1>

    <!-- this marker will be replaced with a component from "/components/post.js" -->
    <div
        data-i-comp="/components/post.js"
        data-i-attrs='{
            "title":   "Post of Frank",
            "content": "Very interested content!",
            "author":  "Frank"
        }'>
    </div>

    <a href="https://somesite.com">Visit author</a>


    <script type="module">
        import { runIntegrations } from "./hamex/render.js"

        document.addEventListener("DOMContentLoaded", ()=> {
            runIntegrations()
        })
    </script>
</body>
</html>
```
```ts
// post.js

import { $ } from "../hamex/component.js"

export default function $post(attrs) {
    const { title, content, author } = attrs

    return (
        $.div([
            $.h3(title),
            $.p(content),
            $.span(author)
        ])
    )
}
```

### 🛠️ Architectural freedom and flexibility

Hamex does not lock you into constraints. It __allows you to build any architecture__ suitable for your scale and needs, for example:

- Component-Based for rapid development;
```ts
import { $ } from "./hamex/component.js"
import { State } from "./hamex/reactivity.js"

function $counter() {
    const count = new State(0)

    return (
        $.div([
            $.span(()=> `Count is ${count.v}`),
            $.button({ on_click: ()=> count.v++ }, "+"),
            $.button({ on_click: ()=> count.v-- }, "-"),
        ])
    )
}
```

- MVVM for separating logic from UI;
```ts
import { $ } from "./hamex/component.js"
import { useRState, type RState } from "./hamex/reactivity.js"

// ViewModel
class CounterVM {
    readonly count:     RState<number>
    private  _setCount: (value: number)=> void

    constructor(initValue: number) {
        [this.count, this._setCount] = useRState(initValue)
    }

    increment = ()=> this._setCount(this.count.v + 1)

    decrement = ()=> this._setCount(this.count.v - 1)
}

// View
function $counter() {
    const vm = new CounterVM(0)

    return (
        $.div([
            $.span(()=> `Count is ${vm.count.v}`),
            $.button({ on_click: vm.increment }, "+"),
            $.button({ on_click: vm.decrement }, "-"),
        ])
    )
}
```

- FLUX for unidirectional data flow and state history;
```ts
import { $ } from "./hamex/component.js"
import BaseStorage, { getStorage } from "./hamex/storage.js"

type StorageState = { count: number }

class Storage extends BaseStorage<StorageState> {
    constructor(initValue: number) {
        super({ count: initValue }, 10, "counter-storage")
    }

    increment = ()=> {
        const { count } = this.states
        this.update("increment", null, {
            count: count.v + 1
        })
    }

    decrement = ()=> {
        const { count } = this.states
        this.update("decrement", null, {
            count: count.v - 1
        })
    }
}

function $counter() {
    const s: Storage = getStorage("counter-storage")
    const { count } = s.states

    return (
        $.div([
            $.span(()=> `Count is ${count.v}`),
            $.button({ on_click: s.increment }, "+"),
            $.button({ on_click: s.decrement }, "-"),
        ])
    )
}
```
- And others.

The library also allows you to rewrite existing modules or create your own - from simple plugins to complex reactive tools.
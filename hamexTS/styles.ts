class Styles {
    private count = 0
    private files = new Map<string, string>()

    private insertStyle(style: any, cls: string) {
        const st = document.createElement('style')
        st.dataset[cls] = ''

        st.textContent = style
        document.head.appendChild(st)
    }

    import(path: string): string {
        const cls_ = this.files.get(path)

        if (cls_)
            return cls_

        const cls = 'rc' + this.count
        this.count++

        fetch(path).then(r => {
            if (r.ok) return r.text()
            throw new Error('HTTP error: status ' + r.status)
        }).then(st => {
            st = st.replaceAll('#c', '.' + cls)
            this.insertStyle(st, cls)
        })

        this.files.set(path, cls)
        return cls
    }

    add(style: string): string {
        const cls = 'rc' + this.count
        this.count++
        
        style = style.replaceAll('#c', '.' + cls)
        this.insertStyle(style, cls)

        return cls
    }
}

export const styles = new Styles()
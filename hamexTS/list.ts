export type Node = {
    next: Node | null,
    prev: Node | null,
}

export function remove(node: Node): boolean {
    if (!node.next && !node.prev)
        return false

    if (node.next)
        node.next.prev = node.prev

    if (node.prev)
        node.prev.next = node.next

    return true
}

export function insertBefore(node: Node, rel: Node) {
    if (rel.prev)
        rel.prev.next = node

    node.prev = rel.prev
    rel.prev = node
    node.next = rel
}

export function insertAfter(node: Node, rel: Node) {
    if (rel.next)
        rel.next.prev = node

    node.next = rel.next
    rel.next = node
    node.prev = rel
}
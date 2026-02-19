"use strict";export function remove(node){if(!node.next&&!node.prev)
return!1;if(node.next)
node.next.prev=node.prev;if(node.prev)
node.prev.next=node.next;return!0}
export function insertBefore(node,rel){if(rel.prev)
rel.prev.next=node;node.prev=rel.prev;rel.prev=node;node.next=rel}
export function insertAfter(node,rel){if(rel.next)
rel.next.prev=node;node.next=rel.next;rel.next=node;node.prev=rel}
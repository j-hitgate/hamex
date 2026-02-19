"use strict";import*as list from "./list.js";import{useRState}from "./reactivity.js";const storages=new Map();export function getStorage(name){return storages.get(name)}
export function getStorageNames(){return storages.keys()}
export default class BaseStorage{states={};updaters={};historyMaxSize;first;last;len;constructor(model,name,historyMaxSize){if(storages.has(name))
throw new Error(`storage error: storage with name ${name} is already exists`);storages.set(name,this);this.historyMaxSize=historyMaxSize>0?historyMaxSize:1;const node={data:{action:"init",payload:"null",model},next:null,prev:null};this.first=node;this.last=node;this.len=1;for(const[key,val]of Object.entries(model)){const k=key;[this.states[k],this.updaters[k]]=useRState(val)}}
pushState(action,payload,model){payload=JSON.stringify(payload);const node={data:{action,payload,model},next:null,prev:null};list.insertAfter(node,this.last);this.last=node;node.next=null;if(this.len==this.historyMaxSize){list.remove(this.first);this.first=this.first.next}else this.len++}
update(action,payload,patch){const model={...this.last.data.model,...patch};this.pushState(action,payload,model);for(const[key,val]of Object.entries(patch))
this.updaters[key](val)}
restore(model){for(const[key,val]of Object.entries(model))
this.updaters[key](val)}
back(delta=1){let node=this.last;for(let i=0;i<delta;i++){if(!node.prev)break;node=node.prev;this.len--}
this.last=node;this.restore(node.data.model)}
forward(delta=1){let node=this.last;for(let i=0;i<delta;i++){if(!node.next)break;node=node.next;this.len++}
this.last=node;this.restore(node.data.model)}
exportHistory(){const history=new Array(this.len);let node=this.first;for(let i=0;i<this.len;i++){history[i]=node.data;node=node.next}
return JSON.stringify(history)}
exportModel(){return JSON.stringify(this.last.data.model)}
restoreHistory(_history){const history=JSON.parse(_history);if(!Array.isArray(history)||!history)
throw new Error("storage error: invalid history format");this.first={data:history[0],next:null,prev:null};this.last=this.first;this.len=1;for(let i=1;i<history.length;i++){const{action,payload,model}=history[i];this.pushState(action,payload,model)}
this.restore(this.last.data.model)}}
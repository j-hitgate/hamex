"use strict";import{$}from "./component.js";import{trackStates}from "./reactivity.js";class Switcher{constructor(key,comps,cache,dp){this.key=key;this.comps=comps;comps._none_=()=>$.div({hidden:!0});const[states,k]=dp.length>0?[new Set(dp),key(null)]:trackStates(()=>key(null));this.key_=k;this.node=this.createNode(k);if(cache){this.cache={};this.cache[k]=this.node}
this.node.onMount(()=>{states.forEach((s)=>s.on(this.switch));this.node.getParent().onUnmount(()=>states.forEach((s)=>s.off(this.switch)))})}
node;key_;cache;createNode(key){const fn=this.comps[key in this.comps?key:"_default_"];if(!fn)
throw new Error(`switcher error: element by key ${key} not exists`);return fn()}
switch=(s)=>{const key=this.key(s);if(this.key_===key)
return;let node;if(this.cache&&key in this.cache)
node=this.cache[key];else{node=this.createNode(key);if(this.cache)
this.cache[key]=node}
this.node.replace(node,!this.cache);this.node=node;this.key_=key};getNode(){return this.node}}
export default function switcher(o){return new Switcher(o.key,o.comps,o.cache??!0,o.dp??[]).getNode()}
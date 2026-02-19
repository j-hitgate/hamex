"use strict";import{BaseState,trackStates}from "./reactivity.js";class Observer{observer;nodes=new Map();constructor(onVisibilityChange,root){this.observer=new IntersectionObserver((entries)=>{for(const en of entries)
if(en.target instanceof HTMLElement){const node=this.nodes.get(en.target);onVisibilityChange(en.isIntersecting,node.data.model)}},{root:root.element,threshold:0.1});root.onUnmount(()=>this.disconnect())}
observe(node){const el=node.element;if(this.nodes.has(el))return;this.nodes.set(el,node);this.observer.observe(el);node.onUnmount(()=>this.unobserve(node))}
unobserve(node){this.nodes.delete(node.element);this.observer.unobserve(node.element)}
disconnect(){this.nodes.clear();this.observer.disconnect()}}
export class Collection{constructor(compGen,key,models,dp,isReorder,onVisibilityChange){this.compGen=compGen;this.key=key;this.models=models;this.dp=dp;this.isReorder=isReorder;this.onVisibilityChange=onVisibilityChange}
root;nodes=new Map();observer;bind(root){this.root=root;if(this.onVisibilityChange)
this.observer=new Observer(this.onVisibilityChange,root);const[dp,models]=this.dp.length>0?[new Set(this.dp),this.models()]:trackStates(this.models);this.dp=[];root.onMount(()=>dp.forEach((s)=>s.on(this.update)));root.onUnmount(()=>dp.forEach((s)=>s.off(this.update)));const nodes=models.map((m)=>{const node=this.createNode(m);this.nodes.set(node.data.key,node);return node});return nodes}
createNode(model){const node=this.compGen(model);node.data.key=this.key(model);node.data.model=model;if(this.observer)
node.onMount(()=>this.observer?.observe(node));return node}
add(models){const nodes=new Array(models.length);for(let i=0;i<models.length;i++){const node=this.createNode(models[i]);const key=node.data.key;if(this.nodes.has(key))
throw new Error(`collection error: element by key ${key} is already exists`);nodes[i]=node;this.nodes.set(key,node)}
this.root.append(nodes)}
reorder(keys){if(this.nodes.size<2)
return;let l=0;let r=keys.length-1;let left=null;let right=null;while(l<r){let key=keys[l];left=left?left.next:this.root.firstChld();if(key!==left.data.key){const node=this.nodes.get(key);left.insert(node);left=node}
l++;key=keys[r];right=right?right.prev:this.root.lastChld();if(key!==right.data.key){const node=this.nodes.get(key);right.insert(node,"after");right=node}
r--}}
update=()=>{const models=this.models();const keys=models.map(this.key);const models_=new Map(keys.map((key,i)=>[key,models[i]]));const newModels=[];for(const[key,model]of models_)
if(!this.nodes.has(key))
newModels.push(model);this.add(newModels);if(this.nodes.size>models_.size){for(const node of this.root.chld())
if(!models_.has(node.data.key)){this.nodes.delete(node.data.key);node.remove()}}
if(this.isReorder)
this.reorder(keys)}}
export default function collection(o){return new Collection(o.compGen,o.key,o.models,o.dp??[],o.isReorder??!0,o.onVisibilityChange??void 0)}
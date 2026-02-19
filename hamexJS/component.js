"use strict";import{Collection}from "./collection.js";import*as list from "./list.js";import{trackStates}from "./reactivity.js";export function getDynVal(dyn){return typeof dyn=="function"?dyn(null):dyn}
export function findEl(selector){const el=document.querySelector(selector);if(!(el instanceof HTMLElement))
throw new Error(`element by "${selector}" not found`);return el}
class EdgeVNode{isEdge=!0;next=null;prev=null}
export class VNode{constructor(target,attrs){this.target=target;this.attrs=attrs;list.insertBefore(this.first,this.last);const chld=attrs.chld;let chldList=null;if(Array.isArray(chld))
chldList=chld;else if(chld instanceof Collection)
chldList=chld.bind(this);if(chldList!=null){chldList.forEach((c)=>this.appendV(c));delete attrs.chld}
this.tagName=typeof target=="string"?target.toUpperCase():target.tagName}
el;tagName;_cls={};_attrs={};_styles={};data={};first=new EdgeVNode();last=new EdgeVNode();isEdge=!1;next=new EdgeVNode();prev=new EdgeVNode();parent=null;onMountCbs=[];onUnmountCbs=[];setAttr(key,val){const valStr=String(val);if(this._attrs[key]===valStr)
return;this._attrs[key]=valStr;if(typeof val=="boolean")
val?this.el.setAttribute(key,""):this.el.removeAttribute(key);else this.el.setAttribute(key,valStr)}
setStyle(key,val){val=String(val);if(this._styles[key]===val)
return;if(!val){delete this._styles[key];this.el.style.removeProperty(key)}else{this._styles[key]=val;if(key[0]=="-")
this.el.style.setProperty(key,val);else this.el.style[key]=val}}
setCls(key,cls){if(typeof cls=="boolean")
cls=cls?key:"";if(this._cls[key]===cls)
return;if(this._cls[key])
this.el.classList.remove(this._cls[key]);this._cls[key]=cls;if(cls)
this.el.classList.add(cls)}
setDynAttr(keyDp,updFn){let dp;if(keyDp in this.attrs){dp=new Set(this.attrs[keyDp]);updFn(null)}else[dp]=trackStates(()=>updFn(null));dp.forEach((s)=>s.on(updFn));this.onUnmount(()=>dp.forEach((s)=>s.off(updFn)))}
setClasses(cls){for(const[key,cl]of Object.entries(cls))
if(typeof cl=="function")
this.setDynAttr(`cls_${key}_dp`,(s)=>this.setCls(key,cl(s)));else this.setCls(key,cl)}
setStyles(styles){for(const[key,st]of Object.entries(styles))
if(typeof st=="function")
this.setDynAttr(`style_${key}_dp`,(s)=>this.setStyle(key,st(s)));else this.setStyle(key,st)}
updateEl(key,val){switch(key){case "cls":this.setAttr("class",val);break;case "shown":this.setAttr("hidden",!val);break;case "chld":this.el.textContent=val;break;default:if(key.startsWith("data_"))
this.el.dataset[key.substring(5)]=String(val);else this.setAttr(key,val)}}
setEl(el){this.el=el;for(const[key,val]of Object.entries(this.attrs)){if(key=="dp"||key.endsWith("_dp"))
continue;else if(key=="onMount")
this.onMount(val);else if(key=="onUnmount")
this.onUnmount(val);else if(key.startsWith("on_"))
val&&el.addEventListener(key.substring(3),val);else if(typeof val=="object"){if(key=="cls")
this.setClasses(val);else if(key=="style")
this.setStyles(val);else if(key.startsWith("bind_"))
val.bind(this)}else if(typeof val=="function")
this.setDynAttr(`${key}_dp`,(s)=>this.updateEl(key,val(s)));else this.updateEl(key,val)}
this.attrs={}}
firstChld(){const node=this.first.next;return node.isEdge?null:node}
lastChld(){const node=this.last.prev;return node.isEdge?null:node}*chld(){let node=this.first.next;while(!node.isEdge){yield node;node=node.next}}
get element(){return this.el}
getParent(){return this.parent}
materialize(){if(this.el)
return this.el;const el=typeof this.target=="string"?document.createElement(this.target):this.target;this.target=el.tagName.toLowerCase();this.setEl(el);const f=document.createDocumentFragment();for(const node of this.chld())
f.appendChild(node.materialize());el.appendChild(f);return el}
integrate(marker){if(typeof marker=="string")
marker=findEl(marker);marker.parentElement.insertBefore(this.materialize(),marker);marker.remove();this.mount()}
hydrate(root){if(typeof root=="string")
root=findEl(root);if(this.el){if(root==this.el)
return;throw new Error("hydrate error: VNode is already materialized/hydrated")}
if(root.tagName.toUpperCase()!=this.tagName){this.integrate(root);return}
const chld=[];let node=this.first.next;for(const c of root.children){if(!(c instanceof HTMLElement&&c.dataset.hPass===void 0&&c.dataset.iComp===void 0))
continue;if(node.isEdge){console.warn("hydrate: fewer children were expected");this.integrate(root);return}
if(!c.dataset.hEvent)
chld.push(c);node=node.next}
if(!node.isEdge){console.warn("hydrate: more children were expected");this.integrate(root);return}
this.setEl(root);node=this.first.next;for(const c of chld){node.hydrate(c);node=node.next}
this.mount();this.target=root.tagName.toLowerCase();root.removeAttribute("data-h-event");root.removeAttribute("data-h-comp");root.removeAttribute("data-h-attrs")}
onMount(callback){this.onMountCbs.push(callback)}
mount(){this.onMountCbs.forEach((cb)=>cb());this.onMountCbs=[];for(const node of this.chld())
node.mount()}
onUnmount(callback){this.onUnmountCbs.push(callback)}
unmount(){this.onUnmountCbs.forEach((cb)=>cb());this.onUnmountCbs=[];for(const node of this.chld())
node.unmount()}
remove(isUnmount=!0){list.remove(this);if(isUnmount)
this.parent=null;if(this.el){this.el.remove();if(isUnmount)
this.unmount()}}
appendV(node){list.insertBefore(node,this.last);node.parent=this}
append(nodes){if(!Array.isArray(nodes))
nodes=[nodes];for(const node of nodes){const isMount=!node.parent;if(!isMount)
list.remove(node);this.appendV(node);if(this.el){this.el.appendChild(node.materialize());if(isMount)
node.mount()}}}
insert(node,place="before"){if(!this.parent)
throw new Error("insert error: VNode dont has parent");const isMount=!node.parent;if(!isMount)
list.remove(node);place=="before"?list.insertBefore(node,this):list.insertAfter(node,this);node.parent=this.parent;if(!this.el)
return;const parent=this.el.parentElement;const el=node.materialize();if(place=="before")
parent.insertBefore(el,this.el);else node.next.isEdge?parent.appendChild(el):parent.insertBefore(el,node.next.el);if(isMount)
node.mount()}
replace(node,isUnmount=!0){this.insert(node);this.remove(isUnmount)}}
function getAttrs(opts){if(opts.length==1)
return opts[0].constructor===Object?opts[0]:{chld:opts[0]};if(opts.length==2){const[attrs,chld]=opts;attrs.chld=chld;return attrs}
return{}}
export const $=new Proxy({},{get(_,tag){return(...opts)=>new VNode(tag,getAttrs(opts))}});export function slot(target,...opts){if(typeof target=="string")
target=findEl(target);return new VNode(target,getAttrs(opts))}
export class Ref{node;bind(node){this.node=node}
get(){return this.node?.element}}
export function range(len,gen){const result=new Array(len);for(let i=0;i<len;i++)
result[i]=gen(i);return result}
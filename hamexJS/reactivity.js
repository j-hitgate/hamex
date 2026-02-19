"use strict";class PubSub{callbacks=new Set();on(callback){this.callbacks.add(callback)}
off(callback){this.callbacks.delete(callback)}}
const channels=new Map();export function getChannel(name){return channels.get(name)}
export function getChannelNames(){return channels.keys()}
export class Channel extends PubSub{constructor(name=""){super();this.name=name;if(!this.name)return;if(channels.has(name))
throw new Error(`channel with name ${name} is already exists`);channels.set(name,this)}
emit(payload){this.callbacks.forEach((cb)=>cb(payload,this))}}
const stateChan=new Channel();export class BaseState extends PubSub{onRead(){stateChan.emit(this)}
onUpdate(){this.callbacks.forEach((cb)=>cb(this))}}
export function trackStates(gen){const states=new Set();const stateHandler=(s)=>states.add(s);stateChan.on(stateHandler);const res=gen();stateChan.off(stateHandler);return[states,res]}
export class State extends BaseState{constructor(val,isLazy=!0){super();this.val=val;this.isLazy=isLazy}
get v(){this.onRead();return this.val}
set v(val){if(!this.isLazy||this.val!==val){this.val=val;this.onUpdate()}}}
export class RState extends BaseState{constructor(val,updRef,isLazy=!0){super();this.val=val;this.isLazy=isLazy;updRef.updater=(val2)=>{if(!this.isLazy||this.val!==val2){this.val=val2;this.onUpdate()}}}
get v(){this.onRead();return this.val}}
export function useRState(val){const ref={};const s=new RState(val,ref);return[s,ref.updater]}
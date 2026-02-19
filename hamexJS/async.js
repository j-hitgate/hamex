"use strict";import{useRState}from "./reactivity.js";export function defer(o){const fb=o.fallback();fb.onMount(async()=>{try{const component=o.load?(await import(o.load)).default:void 0;const data=await o.data;fb.replace(o.component(data,component))}catch(err){if(o.errorBanner)
fb.replace(o.errorBanner(err));o.onError?.(err)}});return fb}
export function useTask(){const[isPending,setIsPending]=useRState(!1);let tasks=0;return[isPending,(task,catch_)=>{tasks++;setIsPending(!0);if(typeof task=="function")
setTimeout(()=>{try{task()}catch(err){catch_?.(err)}finally{tasks--;if(tasks==0)setIsPending(!1)}},0);else{if(catch_)
task.catch(catch_);task.finally(()=>{tasks--;if(tasks==0)setIsPending(!1)})}}]}
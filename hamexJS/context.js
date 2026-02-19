"use strict";let context=void 0;export function withContext(ctx,component){const memo=context;context=ctx;const node=component();context=memo;return node}
export function getContext(){return context}
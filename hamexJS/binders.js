"use strict";export class ValueBinder{constructor(initVal=""){this.initVal=initVal}
el;bind(node){this.el=node.element;if(this.initVal)
this.v=this.initVal}
get v(){return this.el?.value??this.initVal}
set v(val){if(this.el)
this.el.value=val;else this.initVal=val}}
export class CheckedBinder{constructor(initVal=!1){this.initVal=initVal}
el;bind(node){this.el=node.element;if(this.initVal)
this.v=this.initVal}
get v(){return this.el?.checked??this.initVal}
set v(val){if(this.el)
this.el.checked=val;else this.initVal=val}}
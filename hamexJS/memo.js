"use strict";export default class Memo{constructor(val,dp){this.val=val;this.dp=dp;this.val_=val();this.dp_=dp()}
val_;dp_;get v(){const dp=this.dp();if(this.dp_.length!=dp.length){this.dp_=dp;this.val_=this.val();return this.val_}
for(let i=0;i<dp.length;i++)
if(this.dp_[i]!==dp[i]){this.dp_=dp;this.val_=this.val();break}
return this.val_}}
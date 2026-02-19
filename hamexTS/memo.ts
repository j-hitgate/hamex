export default class Memo<T> {
    private val_: T
    private dp_: any[]

    constructor(
        private val: ()=> T,
        private dp: ()=> any[],
    ) {
        this.val_ = val()
        this.dp_ = dp()
    }

    get v(): T {
        const dp = this.dp()

        if (this.dp_.length != dp.length) {
            this.dp_  = dp
            this.val_ = this.val()
            return this.val_
        }
        
        for (let i = 0; i < dp.length; i++)
            if (this.dp_[i] !== dp[i]) {
                this.dp_  = dp
                this.val_ = this.val()
                break
            }
        
        return this.val_
    }
}
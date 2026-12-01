export class Ability {
    #maxCD; // 1 = "once a turn", 0 = "unlimited uses"
    #CD;
    #targeting;

    constructor(maxCD) {
        this.#maxCD = maxCD;
    }

    get maxCD() { return this.#maxCD; }
    set maxCD(cd) { this.#maxCD = cd; }
    get CD() { return this.#CD; }
    set CD(cd) { this.#CD = cd; }

    getTargets() {
        return(targeting);
    }

    effect() {

    }
}
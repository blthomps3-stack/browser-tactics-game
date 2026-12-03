import { getMoveRange, getBasicRange } from "./Grid.js";

export class Ability {
    #user;
    #name;
    #desc;
    #maxCD; // 1 = "once a turn", 0 = "unlimited uses"
    #CD = 0;

    constructor(user, name, desc, maxCD) {
        this.#user = user;
        this.#name = name;
        this.#desc = desc;
        this.#maxCD = maxCD;
    }

    get user() { return this.#user; }
    set user(unit) { this.#user = unit; }
    get name() { return this.#name; }
    // set name(str) { this.#name = str; }
    get desc() { return this.#desc; }
    // set desc(str) { this.#desc = str; }
    get maxCD() { return this.#maxCD; }
    set maxCD(cd) { this.#maxCD = cd; }
    get CD() { return this.#CD; }
    set CD(cd) { this.#CD = cd; }

    isUsable() {
        return CD === 0;
    }

    getRange() {
        // this function will differ per ability
    }

    effect() {
        // this function will differ per ability
        // But it should always* have
        this.#CD = this.#maxCD;
    }
}

export class BasicMove extends Ability {
    constructor(user){
        super(user, "Move", "Move to a space within your movement range.", 1);
    }

    getRange(grid) {
        return(getMoveRange(grid, this.user));
    }

    effect(grid, targetTile) {
        grid[this.user.x][this.user.y].contains = 0;
        this.user.x = targetTile.x;
        this.user.y = targetTile.y;
        grid[targetTile.x][targetTile.y].contains = this.user;
        this.CD = this.maxCD;
    }
}

export class BasicAttack extends Ability {
    #dist;
    #damage;

    constructor(user, name, desc, dist, damage){
        super(user, name, desc, 1);
        this.#dist = dist;
        this.#damage = damage;
    }

    getRange(grid) {
        return(getBasicRange(grid, this.user, this.#dist));
    }

    effect(targetTile) {
        // Gonna need to implement a damage-taking function
    }
}
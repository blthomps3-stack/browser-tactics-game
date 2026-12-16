import { moveUnit, destroyUnit, getMoveRange, getBasicRange, sightLine } from "./Grid.js";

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
        if(this.#CD === 0 && this.#user.faction === "Friendly"){
            return true;
        }
        return false;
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

    getRange() {
        return(getMoveRange(this.user));
    }

    effect(targetTile) {
        moveUnit(this.user, targetTile);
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
    
    get damage() { return this.#damage; }
    set damage(int) { this.#damage = int; }
    get dist() { return this.#dist; }
    set dist(int) { this.#dist = int; }

    getRange() {
        return(getBasicRange(this.user, this.#dist));
    }

    effect(targetTile) {
        if(targetTile.occupant){
            targetTile.occupant.damage(this.#damage);
            if(targetTile.occupant.hp <= 0){
                destroyUnit(targetTile.occupant);
            }
        }
        this.CD = this.maxCD;
    }
}

export class SightAttack extends BasicAttack {
    constructor(user, name, desc, dist, damage){
        super(user, name, desc, dist, damage);
    }

    effect(targetTile){
        targetTile = sightLine(this.user, targetTile);
        if(targetTile.occupant){
            targetTile.occupant.damage(this.damage);
            if(targetTile.occupant.hp <= 0){
                destroyUnit(targetTile.occupant);
            }
        }
        this.CD = this.maxCD;
    }
}
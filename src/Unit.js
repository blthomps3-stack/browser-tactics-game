import { BasicMove, BasicAttack, SightAttack } from "./Ability.js";
import { grid } from "./Grid.js"; 

export class Unit {
    #x;
    #y;
    #color;
    #shape;
    #faction; // "Friendly" | "Enemy"

    constructor(x, y, color, shape, faction){
        this.#x = x;
        this.#y = y;
        this.#color = color;
        this.#shape = shape;
        this.#faction = faction;
        grid[x][y].occupant = this;
        grid.units.push(this);
        if(faction === "Enemy"){
            grid.enemies.push(this);
        } else if(faction === "Friendly") {
            grid.friendlies.push(this);
        }
    }

    get x() { return this.#x; }
    set x(int) { this.#x = int; }
    get y() { return this.#y; }
    set y(int) { this.#y = int; }
    get color() { return this.#color; }
    set color(str) { this.#color = str; }
    get shape() { return this.#shape; }
    get faction() { return this.#faction; }
    set faction(str) { this.#faction = str; }
}

export class Combatant extends Unit {
    #hp;
    #speed;
    #abilities;

    constructor(x,y, color, faction, hp, speed){
        super(x, y, color, "Circle", faction);
        this.#hp = hp;
        this.#speed = speed;
        this.#abilities = [];
    }

    get hp() { return this.#hp; }
    set hp(int) { this.#hp = int; }
    get speed() { return this.#speed; }
    set speed(int) {this.#speed = int; }
    get abilities() { return this.#abilities; }
    
    damage(amnt) {
        console.log("Before: " + this.#hp)
        this.#hp -= amnt;
        console.log("After: " + this.#hp);
    }
}

export class Player extends Combatant {

    constructor(x, y, color, hp, speed){
        super(x, y, color, "Friendly", hp, speed);
        this.abilities.push(new BasicMove(this), new SightAttack(this, "attack", "basic attack", 7, 100));
    }
}

export class Enemy extends Combatant {
    constructor(x,y,color,hp, speed){
        super(x,y,color, "Enemy", hp, speed);
        this.abilities.push(new BasicMove(this), new BasicAttack(this, "attack", "basic attack", 7, 20));
    }
}
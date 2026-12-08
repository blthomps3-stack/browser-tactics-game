import { Ability, BasicMove, BasicAttack } from "./Ability.js";

export class Unit {
    #x;
    #y;
    #color;
    #shape;
    #faction; // "Friendly" | "Enemy" | "Neutral"

    constructor(x, y, color, shape, faction){
        this.#x = x;
        this.#y = y;
        this.#color = color;
        this.#shape = shape;
        this.#faction = faction;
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
    
    renderUnit(size, ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(
            (this.x * size) + (size / 2),
            (this.y * size) + (size / 2),
            size / 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
}

export class Cover extends Unit {
    #hp; 

    constructor(x,y){
        super(x, y, "#333", "Square", "Neutral");
        this.#hp = 2;
    }

    get hp() { return this.#hp; }
    set hp(int) { this.#hp = int; }

    damage(amnt) {
        if(amnt > 0){
            this.#hp--;
            this.color = "#622020";
        }
    }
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
        this.hp -= amnt;
    }
}

export class Player extends Combatant {

    constructor(x, y, color, hp, speed){
        super(x, y, color, "Player", hp, speed);
        this.abilities.push(new BasicMove(this), new BasicAttack(this, "attack", "basic attack", 7, 100));
    }
    
    renderUnit(size, ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(
            (this.x * size) + (size / 2),
            (this.y * size) + (size / 2),
            size / 2.5,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
}
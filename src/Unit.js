import { Ability, BasicMove, BasicAttack } from "./Ability.js";

export class Unit {
    #x;
    #y;
    #color;
    #speed;

    constructor(x, y, color, speed){
        this.#x = x;
        this.#y = y;
        this.#color = color;
        this.#speed = speed;
    }

    set x(int) { this.#x = int; }
    get x() { return this.#x; }
    set y(int) { this.#y = int; }
    get y() { return this.#y; }
    get color() { return this.#color; }
    set speed(int) { this.#speed = int; }
    get speed() { return this.#speed; }
    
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

export class Player extends Unit {
    #abilities;

    constructor(x, y, color, speed){
        super(x, y, color, speed);
        this.#abilities = [new BasicMove(this), new BasicAttack(this, "attack", "basic attack", 7, 100)];
    }

    get abilities() { return this.#abilities; }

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
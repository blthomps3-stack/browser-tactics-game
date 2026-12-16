// Currently the only purpose of Obstacle.js is just for the sake of avoiding circular dependency
// (If they were counted as Units there'd be a Grid -> Units -> Abilities -> Grid loop)

export class Obstacle {
    #x;
    #y;
    #color;
    #shape;

    constructor(x, y, color, shape){
        this.#x = x;
        this.#y = y;
        this.#color = color;
        this.#shape = shape;
    }

    get x() { return this.#x; }
    set x(int) { this.#x = int; }
    get y() { return this.#y; }
    set y(int) { this.#y = int; }
    get color() { return this.#color; }
    set color(str) { this.#color = str; }
    get shape() { return this.#shape; }
    set shape(str) { this.#shape = str; }
}

export class Cover extends Obstacle {
    #hp; 
    #faction;

    constructor(x,y){
        super(x, y, "#333", "Square");
        this.#hp = 2;
        this.#faction = "Cover";
    }

    get hp() { return this.#hp; }
    set hp(int) { this.#hp = int; }
    get faction() { return this.#faction; }
    set faction(str) { this.#faction = str; }

    damage(amnt) {
        if(amnt > 0){
            this.#hp--;
            this.color = "#622020";
        }
    }
}
import { Cover } from "./Obstacle.js";

const baseGrid = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 1, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

const MAP_WIDTH = baseGrid.length;
const MAP_HEIGHT = baseGrid[0].length;

export class GridPoint {
    #x;
    #y;
    #neighbors = [];
    #occupant;

    constructor(x, y) {
        this.#x = x;
        this.#y = y;
        this.#occupant = null; // empty by default
    }

    get x() { return this.#x; }
    get y() { return this.#y; }
    get neighbors() { return this.#neighbors; }
    set occupant(obj) { this.#occupant = obj; }
    get occupant() { return this.#occupant; }
}

function generateGrid() {
    let grid = new Array(MAP_WIDTH);
    grid.units = [];
    grid.friendlies = [];
    grid.enemies = [];
    for(let i = 0; i < MAP_WIDTH; i++){
        grid[i] = new Array(MAP_HEIGHT);
        for(let j = 0; j < MAP_HEIGHT; j++){
            grid[i][j] = new GridPoint(i, j);
            if(baseGrid[i][j] == 1){
                grid.units.push(new Cover(i, j))
                grid[i][j].occupant = grid.units.at(-1);
            }
        }
    }

    for(let i = 0; i < MAP_WIDTH; i++){
        for(let j = 0; j < MAP_HEIGHT; j++){
            if(i != 0){
                grid[i][j].neighbors.push(grid[i-1][j]);
            }
            if(j != 0) {
                grid[i][j].neighbors.push(grid[i][j-1]);
            }
            if(i != MAP_WIDTH-1){
                grid[i][j].neighbors.push(grid[i+1][j]);
            }
            if(j != MAP_HEIGHT -1) {
                grid[i][j].neighbors.push(grid[i][j+1]);
            }
        }
    }

    grid.width = grid.length;
    grid.height = grid[0].length;

    console.log(grid);

    return(grid);
}

export const grid = generateGrid();

function initSearch(){
    for(let x = 0; x < grid.length; x++){
        for(let y = 0; y < grid[x].length; y++){
            // All variables used only for pathfinding/searching are reset and first defined here
            grid[x][y].visited = false;
            grid[x][y].closed = false;
            grid[x][y].f = 0;
            grid[x][y].g = 0;
            grid[x][y].h = 0;
            grid[x][y].parent = null;
        }
    }
}

// manhattan distance
function heuristic(start, end){
    let d1 = Math.abs(end.x - start.x);
    let d2 = Math.abs(end.y - start.y);

    return d1 + d2;
}

export function getMoveRange(unit){
    initSearch(grid);
    let start = grid[unit.x][unit.y]
    let speed = unit.speed;
    let openList = [];
    let range = [];
    start.g = 0;
    openList.push(start);

    while(openList.length > 0){
        let current = openList[0];

        if(current.g > speed){
            return range;
        } else if(!current.occupant){
            range.push(current);
        }

        openList.shift();
        current.closed = true;
        let neighbors = current.neighbors;
        
        for(const neighbor of neighbors){
            if(!neighbor.closed && (!neighbor.occupant || neighbor.occupant.faction === unit.faction)){
                if(!neighbor.visited){
                    neighbor.g = current.g + 1;
                    openList.push(neighbor);
                    neighbor.visited = true;
                }
                else if(neighbor.g > current.g + 1){
                    neighbor.g = current.g + 1;
                }
            }
        }
    }

    return [];
}

// A* algorithm with multiple goals
export function pathToClosestFriendly(unit){
    initSearch(grid);
    let start = grid[unit.x][unit.y];
    let openList = [];
    let path = [];
    let goals = [];
    for(const friendly of grid.friendlies){
        goals.push(grid[friendly.x][friendly.y]);
    }
    if(!goals){
        return [];
    }
    openList.push(start);

    while(openList.length > 0){
        let current = openList[0];

        openList.shift();
        current.closed = true;
        let neighbors = current.neighbors;
        
        for(const neighbor of neighbors){
            if(!neighbor.closed){
                if(!neighbor.occupant || neighbor.occupant.faction === unit.faction){
                    if(!neighbor.visited){
                        openList.push(neighbor);
                        neighbor.visited = true;
                        neighbor.h = heuristic(neighbor, goals[0]);
                    }
                    else if(neighbor.g <= current.g + 1){
                        continue;
                    }

                    neighbor.g = current.g + 1;
                    // heuristic is set to that of the closest estimated goal
                    for(const goal in goals){
                        let h = heuristic(neighbor, goal);
                        if(neighbor.h > h) {
                            neighbor.h = h;
                        }
                    }
                    neighbor.f = neighbor.g + neighbor.h;
                    neighbor.parent = current;
                } else if(neighbor.occupant.faction === "Friendly"){
                    // Current tile neighbors a member of an opposing faction, so we can end here
                    let temp = current;
                    path.push(temp);
                    while(temp.parent){
                        path.push(temp.parent);
                        temp = temp.parent;
                    }
                    return(path.reverse());
                }
            }
        }
    }

    return [];
}

export function getBasicRange(unit, dist){
    initSearch(grid);
    let start = grid[unit.x][unit.y]
    let openList = [];
    let range = [];
    start.g = 0;
    openList.push(start);

    while(openList.length > 0){
        let current = openList[0];

        if(current.g > dist){
            return range;
        } else { range.push(current) }

        openList.shift();
        current.closed = true;
        let neighbors = current.neighbors;
        
        for(let i = 0; i < neighbors.length; i++){
            let neighbor = neighbors[i];
            if(!neighbor.closed){
                if(!neighbor.visited){
                    neighbor.g = current.g + 1;
                    openList.push(neighbor);
                    neighbor.visited = true;
                }
                else if(neighbor.g > current.g + 1){
                    neighbor.g = current.g + 1;
                }
            }
        }
    }

    return [];
}

export function moveUnit(unit, targetTile){
    if(!grid[targetTile.x][targetTile.y].occupant){
        grid[unit.x][unit.y].occupant = 0;
        unit.x = targetTile.x;
        unit.y = targetTile.y;
        grid[targetTile.x][targetTile.y].occupant = unit;
    } else {
        console.log("Cannot move unit to occupied tile.");
    }
}

export function destroyUnit(unit) {
    const index = grid.units.indexOf(unit);
    if(index !== -1) {
        grid.units.splice(index, 1);
        grid[unit.x][unit.y].occupant = 0;
        if(unit.faction === "Friendly"){
            grid.friendlies.splice(grid.friendlies.indexOf(unit), 1);
        } else if (unit.faction === "Enemy") {
            grid.enemies.splice(grid.enemies.indexOf(unit), 1)
        }
    }
}
import { GameLoop } from "./gameloop.js";
import { Unit, Player } from "./Unit.js";
import { grid, GridPoint, getMoveRange } from "./Grid.js";

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const abbtns = document.getElementById('abilityButtons');

const TILE_SIZE = 40;

const player = new Player(2, 5, '#652886', 4);
grid[player.x][player.y].contains = player;
const units = [player];

let selection = null;
let selectedAbility = null;
let controlMode = "Default"; // 3 planned modes are Default, Info, and Action (info and action are merged currently)
let currentRange = [];

canvas.addEventListener("click", function(e) {
    let mouseX = Math.floor(e.offsetX / TILE_SIZE);
    let mouseY = Math.floor(e.offsetY / TILE_SIZE);

    // console.log(`(${mouseX}, ${mouseY})`)
    if (controlMode === "Default") {
        if(grid[mouseX][mouseY].contains !== 0 && grid[mouseX][mouseY].contains !== 1){
            selection = grid[mouseX][mouseY].contains;
            controlMode = "Info";
            showAbilities(selection);
        }
    } else if (controlMode === "Action") {
        if(currentRange.includes(grid[mouseX][mouseY])){
            selectedAbility.effect(grid[mouseX][mouseY]);
            currentRange = [];
            controlMode === "Info";
        }
    }
});

window.addEventListener("keydown", function(e) {
    if(e.key === "Escape") {
        controlMode = "Default";
        hideAbilities();
        selection = null;
        currentRange = [];
    }
});

function showAbilities(unit){
    unit.abilities.forEach(ability => {
        const abilityButton = document.createElement("button");
        abilityButton.innerText = ability.name;
        abilityButton.addEventListener('click', function() {
            controlMode = "Action";
            selectedAbility = ability;
            currentRange = ability.getRange();
        });
        abbtns.appendChild(abilityButton);
    });
}

function hideAbilities() {
    abbtns.innerHTML = "";
}

function update(deltaTime) {}
function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for(let col = 0; col < grid.width; col++){
        for(let row = 0; row < grid.height; row++){
            ctx.fillStyle = grid[col][row].contains === 1 ? "#333" : "#eee"
            ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE -1, TILE_SIZE -1);
        }
    }
    
    for(let i = 0; i < currentRange.length; i++){
        ctx.fillStyle = "#4b7cd0";
        ctx.fillRect(currentRange[i].x * TILE_SIZE, currentRange[i].y * TILE_SIZE, TILE_SIZE -1, TILE_SIZE -1);
    }

    units.forEach((unit) => unit.renderUnit(TILE_SIZE, ctx));
}

canvas.width = grid.width * TILE_SIZE;
canvas.height = grid.height * TILE_SIZE;
const engine = new GameLoop(update, render);
engine.start();
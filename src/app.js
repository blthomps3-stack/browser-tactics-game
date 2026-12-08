import { GameLoop } from "./gameloop.js";
import { Unit, Player } from "./Unit.js";
import { grid, GridPoint, getMoveRange } from "./Grid.js";

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const abbtns = document.getElementById('abilityButtons');

const TILE_SIZE = 40;

const player = new Player(2, 5, '#652886', 100, 4);
grid[player.x][player.y].occupant = player;
const units = [player];

const gameState = {
    mode: "Default", // "Default" | "Info" | "Action"
    selectedUnit: null,
    selectedAbility: null,
    validTiles: []
};

const modeHandlers = {
    Default: {
        onTileClick(tile) {
            if(!tile.occupant){
                return;
            }
            gameState.selectedUnit = tile.occupant;
            gameState.mode = "Info";
            showAbilities(gameState.selectedUnit);
        },
        onCancel(){
            // already in default mode, nothing to deselect
        }
    },
    Info: {
        onTileClick(tile) {
            if(tile.occupant){
                gameState.selectedUnit = tile.occupant;
            } else {
                gameState.selectedUnit = null;
                gameState.mode = "Default";
            }
        }, 
        onCancel() {
            gameState.selectedUnit = null;
            gameState.mode = "Default";
            hideAbilities();
        }
    },
    Action: {
        onTileClick(tile) {
            if(!gameState.validTiles.includes(tile)) return;
            gameState.selectedAbility.effect(tile);
            gameState.selectedAbility = null;
            gameState.validTiles = [];
            gameState.mode = "Info";
        },
        onCancel() {
            gameState.selectedAbility = null;
            gameState.validTiles = [];
            gameState.mode = "Info";
        }
    }
}

function enterActionMode(ability) {
    if(!gameState.selectedUnit) return;
    gameState.mode = "Action";
    gameState.selectedAbility = ability;
    gameState.validTiles = ability.getRange();
}

function dispatch(event) {
    const handler = modeHandlers[gameState.mode];
    if (event.type === "TILE_CLICK") handler?.onTileClick(event.tile);
    if (event.type === "CANCEL") handler?.onCancel();
}

canvas.addEventListener("click", function(e) {
    const mouseX = Math.floor(e.offsetX / TILE_SIZE);
    const mouseY = Math.floor(e.offsetY / TILE_SIZE);
    const tile = grid[mouseX]?.[mouseY];
    if(tile){
        dispatch({type: "TILE_CLICK", tile});
    }
});

window.addEventListener("keydown", function(e) {
    if(e.key === "Escape") {
        dispatch({ type: "CANCEL" });
    }
    else if (e.key === "Shift") {
        //for testing
        //console.log(gameState);
    }
});

function showAbilities(unit){
    unit.abilities.forEach(ability => {
        const abilityButton = document.createElement("button");
        abilityButton.innerText = ability.name;
        abilityButton.addEventListener('click', function() {
            enterActionMode(ability);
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
            ctx.fillStyle = grid[col][row].occupant === 1 ? "#333" : "#eee"
            ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE -1, TILE_SIZE -1);
        }
    }
    
    for(let i = 0; i < gameState.validTiles.length; i++){
        ctx.fillStyle = "#4b7cd0";
        ctx.fillRect(gameState.validTiles[i].x * TILE_SIZE, gameState.validTiles[i].y * TILE_SIZE, TILE_SIZE -1, TILE_SIZE -1);
    }

    units.forEach((unit) => unit.renderUnit(TILE_SIZE, ctx));
}

canvas.width = grid.width * TILE_SIZE;
canvas.height = grid.height * TILE_SIZE;
const engine = new GameLoop(update, render);
engine.start();
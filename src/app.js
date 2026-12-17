import { GameLoop } from "./gameloop.js";
import { Unit, Player, Enemy } from "./Unit.js";
import { grid, GridPoint, getMoveRange, destroyUnit } from "./Grid.js";
import { Renderer } from "./Renderer.js";
import { meleeBehavior, rangedBehavior } from "./EnemyAI.js";

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const abbtns = document.getElementById('abilityButtons');
const endbtn = document.getElementById('endTurn');

const TILE_SIZE = 40;

const player1 = new Player(2, 5, '#652886', 100, 20);
const player2 = new Player(3, 3, '#28866a', 100, 6);
const player3 = new Player(4, 7, '#865428', 100, 6);

const enemy1 = new Enemy(14, 4, '#862828', 40, 5);
const enemy2 = new Enemy(14, 6, '#862828', 40, 5);
const enemy3 = new Enemy(15, 3, '#862828', 40, 5);

console.log(grid.friendlies);

const gameState = {
    mode: "Default", // "Default" | "Info" | "Action"
    selectedUnit: null,
    selectedAbility: null,
    validTiles: [],
    highlightCol: "rgba(75, 124, 208, 0.45)"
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
                showAbilities(gameState.selectedUnit);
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
            if(!gameState.selectedAbility.isUsable() || !gameState.validTiles.includes(tile)) return;
            gameState.selectedAbility.effect(tile);
            gameState.selectedAbility = null;
            gameState.validTiles = [];
            gameState.mode = "Info";
            showAbilities(gameState.selectedUnit);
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
    if(ability.isUsable()){
        gameState.highlightCol = "rgba(75, 124, 208, 0.45)";
    } else {
        gameState.highlightCol = "rgba(75, 80, 87, 0.45)";
    }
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
        //rangedBehavior(enemy1);
    }
});

function showAbilities(unit){
    if(!unit.abilities) { return; }
    hideAbilities();
    unit.abilities.forEach(ability => {
        const abilityButton = document.createElement("button");
        abilityButton.innerText = ability.name;
        abilityButton.addEventListener('click', function() {
            enterActionMode(ability);
        });
        if(!ability.isUsable()){
            abilityButton.classList.add("unusable");
        }
        abbtns.appendChild(abilityButton);
    });
}

function hideAbilities() {
    abbtns.innerHTML = "";
}

function startTurn() {
    console.log("turn start");
    for(const unit of grid.units){
        if(!!unit.abilities){
            for(const ability of unit.abilities){
                if(ability.CD > 0){ ability.CD -= 1; }
            }
        }
    }
}

function endTurn() {
    console.log("turn end");
    dispatch({ type: "CANCEL" });
    dispatch({ type: "CANCEL" });
    // Enemy actions go here
    for(const enemy of grid.enemies){
        rangedBehavior(enemy);
    }
    startTurn();
}

endbtn.addEventListener('click', function() {
    endTurn();
});

function update(deltaTime) {}
function render() {
    renderer.draw(gameState);
}

canvas.width = grid.width * TILE_SIZE;
canvas.height = grid.height * TILE_SIZE;
const renderer = new Renderer(ctx, TILE_SIZE);
const engine = new GameLoop(update, render);
engine.start();
import { grid } from "./Grid.js";

export class Renderer {
    constructor(ctx, tileSize) {
        this.ctx = ctx;
        this.tileSize = tileSize;
    }

    draw(units, state) {
        const { ctx, tileSize } = this;
        ctx.clearRect(0, 0, grid.length * tileSize, grid[0].length * tileSize);

        // base grid
        for(let x = 0; x < grid.length; x++) {
            for(let y = 0; y < grid[0].length; y++) {
                ctx.fillStyle = "#eee";
                ctx.fillRect(x * tileSize, y * tileSize, tileSize-1, tileSize-1);
            }
        }

        // targetable tiles during action mode
        for(const tile of state.validTiles) {
            ctx.fillStyle = "rgba(75, 124, 208, 0.45)";
            ctx.fillRect(tile.x * tileSize, tile.y * tileSize, tileSize-1, tileSize-1);
        }

        // obstacles
        for(const obstacle of grid.obstacles) {
            ctx.fillStyle = obstacle.color;
            ctx.fillRect(obstacle.x * tileSize, obstacle.y * tileSize, tileSize-1, tileSize-1);
        }

        // units
        for(const unit of units) {
            ctx.fillStyle = unit.color;
            if(unit.shape === "Circle"){
                const cx = (unit.x + 0.5) * tileSize;
                const cy = (unit.y + 0.5) * tileSize;
                const radius = tileSize / 2.5;

                ctx.beginPath();
                ctx.arc(cx, cy, radius, 0, Math.PI * 2);
                ctx.fill();
            } else if ( unit.shape === "Square"){
                ctx.beginPath();
                ctx.rect(unit.x * tileSize, unit.y * tileSize, tileSize-1, tileSize-1);
                ctx.fill();
            }

            if (unit === state.selectedUnit) {
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = "#f59e0b";
                ctx.stroke();
            }
        }
    }
}
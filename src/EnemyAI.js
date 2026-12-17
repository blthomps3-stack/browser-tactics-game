import { grid, getMoveRange, getBasicRange, sightLine, moveUnit, destroyUnit, pathToClosestFriendly } from "./Grid.js";

// This should integrate with the ability system more but I'm gonna have to overhaul abilities for that
export function meleeBehavior(unit) {
    let target;
    let targetTile;
    const moveRange = getMoveRange(unit);
    for(const friendly of grid.friendlies) {
        for(const neighbor of grid[friendly.x][friendly.y].neighbors){
            if(moveRange.indexOf(neighbor) >= 0){
                if(!target || target.hp > friendly.hp){
                    target = friendly;
                    targetTile = neighbor;
                }
                break;
            }
        }
    }

    if(target){
        moveUnit(unit, targetTile);
        target.damage(50);
        if(target.hp <= 0) {
            destroyUnit(target);
        }
    } else {
        let path = pathToClosestFriendly(unit);
        if(path.length < 1) { console.log("Failed to find valid path"); }
        else { moveUnit(unit, path[unit.speed]); }
    }
}

// Currently not entirely functional
// Ranged enemies do move and behave, but they're kinda stupid
//      1. If there are no players close enough to encourage movement they just glue themselves to cover and stand still
//      2. They rely entirely on cover to decide which spots are even worth considering, so they'll also stand still if there's no cover
//      3. They don't care about player movement, only whether they're *currently* out of sight, so they can be very bold sometimes
// 
// Also, if I want to make this generically good I'm gonna have to rework abilities in such a way that this can work off it
// For now it just assumes everything has an attack range of 7
export function rangedBehavior(unit){
    const moveRange = getMoveRange(unit);
    const validTiles = [grid[unit.x][unit.y]];
    let targetTile = validTiles[0];
    let target;
    // Check which tiles in its moverange are adjacent to cover, it will only consider those
    for(const tile of moveRange) {
        if(tile.occupant){ continue; }
        for(const neighbor of tile.neighbors){
            if(neighbor.occupant && neighbor.occupant.faction === "Cover"){
                validTiles.push(tile);
                break;
            }
        }
    }

    // For now, evaluate each tile based on 
    // 1. how many friendly units have it in range
    // 2. how many of those have it in line of sight
    // 3. whether a friendly unit can be shot at from it
    for(const tile of validTiles){
        tile.score = 0;
        const unitRange = getBasicRange(tile, 7);

        for(const friendly of grid.friendlies) {            
            let friendlyRange = getBasicRange(friendly, 7);
            if(friendlyRange.includes(tile)){
                tile.score -= 10;
                if(sightLine(friendly, tile) === tile){
                    tile.score -= 25;
                }
            }
            
            if(unitRange.includes(grid[friendly.x][friendly.y])){
                tile.score += 20;
            }
        }
        if(tile.score > targetTile.score){
            targetTile = tile;
        }
    }

    moveUnit(unit, targetTile);
    const attackRange = getBasicRange(unit, 7);
    for(const friendly of grid.friendlies) {
        if(attackRange.indexOf(grid[friendly.x][friendly.y]) !== -1){
            if(!target || target.hp > friendly.hp){
                target = friendly;
            }
        }
    }
    
    if(target){
        target.damage(25);
        if(target.hp <= 0){
            destroyUnit(target);
        }
    }

    console.log(target);
}
import { grid, getMoveRange, moveUnit, destroyUnit, pathToClosestFriendly } from "./Grid.js";

// This should integrate with the ability system more but I'm gonna have to overhaul abilities for that
export function MeleeBehavior(unit) {
    let target;
    let targetTile;
    const moveRange = getMoveRange(unit);
    // Get the array of units in the opposing faction (doesn't exist yet)
    // and make a new array with only the units adjacent to at least one tile this unit can move to
    for(const unit of grid.friendlies) {
        for(const neighbor of grid[unit.x][unit.y].neighbors){
            if(moveRange.indexOf(neighbor) >= 0){
                if(!target || target.hp > unit.hp){
                    target = unit;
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
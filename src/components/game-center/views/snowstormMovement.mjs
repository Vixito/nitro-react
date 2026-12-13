export function getGridStepFromScreenVector(screenX, screenY) {
    if (Math.hypot(screenX, screenY) <= 0.12) return null;

    // Screen-to-isometric grid projection:
    // sx = (gx - gy) * (TILE_W/2), sy = (gx + gy) * (TILE_H/2)
    // With 2:1 aspect, screen (+1, 0) -> grid (+1, -1), screen (0, +1) -> grid (+1, +1)
    const gridX = screenX + screenY;
    const gridY = screenY - screenX;
    const length = Math.hypot(gridX, gridY);

    const stepX = Math.round(gridX / length);
    const stepY = Math.round(gridY / length);

    if (stepX === 0 && stepY === 0) return null;

    return { x: stepX, y: stepY };
}

export function getGridStepFromKeyboardVector(keyboardX, keyboardY) {
    // Orthogonal Habbo isometric tile axes (identical to Battle Ball):
    // W / ArrowUp    (0, -1) -> (0, -1)  [NE, straight along tile axis]
    // S / ArrowDown  (0, +1) -> (0, +1)  [SW, straight along tile axis]
    // A / ArrowLeft  (-1, 0) -> (-1, 0)  [NW, straight along tile axis]
    // D / ArrowRight (+1, 0) -> (+1, 0)  [SE, straight along tile axis]
    // Diagonal combos (W+A, W+D, S+A, S+D) step corner-to-corner:
    // W+A (-1, -1) -> N, W+D (+1, -1) -> E, S+D (+1, +1) -> S, S+A (-1, +1) -> W
    const stepX = Math.sign(keyboardX);
    const stepY = Math.sign(keyboardY);

    if (stepX === 0 && stepY === 0) return null;

    return { x: stepX, y: stepY };
}

/**
 * Convert an integer grid step (dx, dy) in {-1, 0, 1} into Habbo's official 8-way direction:
 * 0 = NE (0, -1), 1 = E (+1, -1), 2 = SE (+1, 0), 3 = S (+1, +1),
 * 4 = SW (0, +1), 5 = W (-1, +1), 6 = NW (-1, 0), 7 = N (-1, -1)
 */
export function gridStepToHabboDir(stepX, stepY, fallback = 2) {
    const dx = Math.sign(stepX);
    const dy = Math.sign(stepY);

    if (dx === 0 && dy === -1) return 0;
    if (dx === 1 && dy === -1) return 1;
    if (dx === 1 && dy === 0) return 2;
    if (dx === 1 && dy === 1) return 3;
    if (dx === 0 && dy === 1) return 4;
    if (dx === -1 && dy === 1) return 5;
    if (dx === -1 && dy === 0) return 6;
    if (dx === -1 && dy === -1) return 7;
    return fallback;
}

export function getTileStepTarget(x, y, stepX, stepY) {
    return {
        x: Math.floor(x) + 0.5 + stepX,
        y: Math.floor(y) + 0.5 + stepY
    };
}

export function canStepBetweenTiles(fromX, fromY, toX, toY, isTileWalkable, gridWidth, gridHeight = gridWidth) {
    if (toX < 0 || toY < 0 || toX >= gridWidth || toY >= gridHeight) return false;
    if (!isTileWalkable(toX + 0.5, toY + 0.5)) return false;

    const dx = toX - fromX;
    const dy = toY - fromY;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || (dx === 0 && dy === 0)) return false;

    // For diagonal steps, prevent clipping tightly between two solid diagonal corners
    if (dx !== 0 && dy !== 0) {
        const sideA = isTileWalkable(fromX + dx + 0.5, fromY + 0.5);
        const sideB = isTileWalkable(fromX + 0.5, fromY + dy + 0.5);
        if (!sideA && !sideB) return false;
    }

    return true;
}

export function findGridPath(start, destination, isWalkable, gridWidth, gridHeight = gridWidth) {
    const startX = Math.floor(start.x);
    const startY = Math.floor(start.y);
    const targetX = Math.floor(destination.x);
    const targetY = Math.floor(destination.y);

    if (startX === targetX && startY === targetY) return [];
    if (targetX < 0 || targetY < 0 || targetX >= gridWidth || targetY >= gridHeight) return [];
    if (!isWalkable(targetX + 0.5, targetY + 0.5)) return [];

    // A* pathfinder with accurate orthogonal (10) vs diagonal (14) costs so paths are straight and natural
    const key = (x, y) => `${x},${y}`;
    const startKey = key(startX, startY);
    const targetKey = key(targetX, targetY);

    const gScore = new Map([[startKey, 0]]);
    const fScore = new Map([[startKey, Math.max(Math.abs(targetX - startX), Math.abs(targetY - startY)) * 10]]);
    const previous = new Map();
    const open = [{ x: startX, y: startY, k: startKey }];
    const closed = new Set();

    const directions = [
        [1, 0, 10], [0, 1, 10], [-1, 0, 10], [0, -1, 10],
        [1, 1, 14], [-1, 1, 14], [-1, -1, 14], [1, -1, 14]
    ];

    while (open.length > 0) {
        let bestIdx = 0;
        let bestF = fScore.get(open[0].k) ?? Infinity;
        for (let i = 1; i < open.length; i++) {
            const f = fScore.get(open[i].k) ?? Infinity;
            if (f < bestF) {
                bestF = f;
                bestIdx = i;
            }
        }

        const current = open.splice(bestIdx, 1)[0];
        if (current.k === targetKey) {
            const path = [];
            let curKey = targetKey;
            while (curKey !== startKey) {
                const [x, y] = curKey.split(',').map(Number);
                path.push({ x: x + 0.5, y: y + 0.5 });
                curKey = previous.get(curKey);
                if (!curKey) return [];
            }
            return path.reverse();
        }

        closed.add(current.k);
        const curG = gScore.get(current.k) ?? Infinity;

        for (const [stepX, stepY, cost] of directions) {
            const nx = current.x + stepX;
            const ny = current.y + stepY;
            const nextKey = key(nx, ny);
            if (closed.has(nextKey)) continue;
            if (!canStepBetweenTiles(current.x, current.y, nx, ny, isWalkable, gridWidth, gridHeight)) continue;

            const tentativeG = curG + cost;
            if (tentativeG < (gScore.get(nextKey) ?? Infinity)) {
                previous.set(nextKey, current.k);
                gScore.set(nextKey, tentativeG);
                const dx = Math.abs(targetX - nx);
                const dy = Math.abs(targetY - ny);
                const h = Math.min(dx, dy) * 14 + Math.abs(dx - dy) * 10;
                fScore.set(nextKey, tentativeG + h);
                if (!open.some(o => o.k === nextKey)) {
                    open.push({ x: nx, y: ny, k: nextKey });
                }
            }
        }
    }

    return [];
}

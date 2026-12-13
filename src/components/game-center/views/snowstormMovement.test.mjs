import assert from 'node:assert/strict';
import test from 'node:test';
import {
    canStepBetweenTiles,
    findGridPath,
    getGridStepFromKeyboardVector,
    getGridStepFromScreenVector,
    getTileStepTarget,
    gridStepToHabboDir
} from './snowstormMovement.mjs';

test('each keyboard or joystick direction resolves to at most one neighboring tile', () => {
    const directions = [
        [0, -1], [1, -1], [1, 0], [1, 1],
        [0, 1], [-1, 1], [-1, 0], [-1, -1]
    ];

    for (const [screenX, screenY] of directions) {
        const step = getGridStepFromScreenVector(screenX, screenY);

        assert.ok(step);
        assert.ok(Math.abs(step.x) <= 1);
        assert.ok(Math.abs(step.y) <= 1);
        assert.notDeepEqual(step, { x: 0, y: 0 });
    }
    assert.equal(getGridStepFromScreenVector(0, 0), null);
});

test('keyboard directions map cleanly to isometric screen directions and Habbo 8-way headings', () => {
    // Up -> (-1, -1) dir 7 (N)
    assert.deepEqual(getGridStepFromKeyboardVector(0, -1), { x: -1, y: -1 });
    assert.equal(gridStepToHabboDir(-1, -1), 7);
    // Right -> (+1, -1) dir 1 (E)
    assert.deepEqual(getGridStepFromKeyboardVector(1, 0), { x: 1, y: -1 });
    assert.equal(gridStepToHabboDir(1, -1), 1);
    // Down -> (+1, +1) dir 3 (S)
    assert.deepEqual(getGridStepFromKeyboardVector(0, 1), { x: 1, y: 1 });
    assert.equal(gridStepToHabboDir(1, 1), 3);
    // Left -> (-1, +1) dir 5 (W)
    assert.deepEqual(getGridStepFromKeyboardVector(-1, 0), { x: -1, y: 1 });
    assert.equal(gridStepToHabboDir(-1, 1), 5);
    // Up+Right -> (0, -1) dir 0 (NE)
    assert.deepEqual(getGridStepFromKeyboardVector(1, -1), { x: 0, y: -1 });
    assert.equal(gridStepToHabboDir(0, -1), 0);
    // Down+Right -> (+1, 0) dir 2 (SE)
    assert.deepEqual(getGridStepFromKeyboardVector(1, 1), { x: 1, y: 0 });
    assert.equal(gridStepToHabboDir(1, 0), 2);
    // Down+Left -> (0, +1) dir 4 (SW)
    assert.deepEqual(getGridStepFromKeyboardVector(-1, 1), { x: 0, y: 1 });
    assert.equal(gridStepToHabboDir(0, 1), 4);
    // Up+Left -> (-1, 0) dir 6 (NW)
    assert.deepEqual(getGridStepFromKeyboardVector(-1, -1), { x: -1, y: 0 });
    assert.equal(gridStepToHabboDir(-1, 0), 6);
    assert.equal(getGridStepFromKeyboardVector(0, 0), null);
});

test('a directional input targets the center of exactly the next tile', () => {
    const target = getTileStepTarget(2.78, 3.12, 1, -1);
    assert.deepEqual(target, { x: 3.5, y: 2.5 });
});

test('click-to-move paths visit adjacent tile centers and route around blocked tiles', () => {
    const blocked = new Set(['2,2']);
    const path = findGridPath(
        { x: 0.5, y: 0.5 },
        { x: 4.5, y: 4.5 },
        (x, y) => !blocked.has(`${Math.floor(x)},${Math.floor(y)}`),
        5
    );

    assert.deepEqual(path.at(-1), { x: 4.5, y: 4.5 });
    assert.ok(path.every(tile => !(tile.x === 2.5 && tile.y === 2.5)));

    let previous = { x: 0.5, y: 0.5 };
    for (const tile of path) {
        assert.ok(Math.abs(tile.x - previous.x) <= 1);
        assert.ok(Math.abs(tile.y - previous.y) <= 1);
        assert.notDeepEqual(tile, previous);
        assert.equal(canStepBetweenTiles(Math.floor(previous.x), Math.floor(previous.y), Math.floor(tile.x), Math.floor(tile.y), (x, y) => !blocked.has(`${Math.floor(x)},${Math.floor(y)}`), 5), true);
        previous = tile;
    }
});

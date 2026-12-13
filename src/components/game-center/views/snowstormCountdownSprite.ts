// Authentic Habbo SnowStorm isometric 3D extruded golden-orange pixel numerals (3, 2, 1)
// Rendered via true isometric voxel extrusion + crisp 1px dark brown outline (imageSmoothingEnabled = false)

const DIGIT_GRIDS: Record<number, string[]> = {
    3: [
        '########',
        '#########',
        '##....###',
        '......###',
        '...#####.',
        '...#####.',
        '......###',
        '##....###',
        '#########',
        '.#######.'
    ],
    2: [
        '.#######.',
        '#########',
        '##....###',
        '.....###.',
        '...####..',
        '.####....',
        '###......',
        '###....##',
        '#########',
        '#########'
    ],
    1: [
        '...####..',
        '..#####..',
        '.######..',
        '###.###..',
        '....###..',
        '....###..',
        '....###..',
        '....###..',
        '.########',
        '.########'
    ]
};

const spriteCache = new Map<number, HTMLCanvasElement>();

/**
 * Generates a crisp isometric 3D golden-orange numeral canvas matching Habbo SnowStorm's
 * 3-2-1 arena start countdown (top golden highlight, extruded isometric side wall, dark outline).
 */
export function getSnowStormCountdownSprite(digit: 1 | 2 | 3): HTMLCanvasElement | null
{
    if (typeof document === 'undefined') return null;
    const cached = spriteCache.get(digit);
    if (cached) return cached;

    const grid = DIGIT_GRIDS[digit];
    if (!grid) return null;

    const rows = grid.length;
    const cols = Math.max(...grid.map(r => r.length));

    // Isometric cell projection: digit stands vertically on the SW-NE isometric plane
    // Front face leans gently in 2:1 isometric perspective, extruded backwards-left for 3D depth!
    const cellW = 4;
    const cellH = 4;
    const depthSteps = 10; // Extrusion depth (top-right / left-back bevel matching reference image)

    const pad = 16;
    const width = cols * cellW + depthSteps * 2 + pad * 2 + 24;
    const height = rows * cellH + cols * 2 + depthSteps + pad * 2 + 24;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;

    const originX = pad + 18;
    const originY = pad + Math.round(cols * 1.8) + 12;

    const isFilled = (r: number, c: number) =>
    {
        if (r < 0 || r >= rows || c < 0 || c >= grid[r].length) return false;
        return grid[r][c] === '#';
    };

    // Draw back-to-front extrusion layers (from deepest layer z=depthSteps down to z=0)
    // Extrudes slightly UP-LEFT (-1, -0.5) so the bright top face & extruded golden-orange bevels pop!
    for (let z = depthSteps; z >= 0; z--)
    {
        const offX = -Math.round(z * 1.1);
        const offY = -Math.round(z * 0.55);

        for (let r = 0; r < rows; r++)
        {
            for (let c = 0; c < cols; c++)
            {
                if (!isFilled(r, c)) continue;

                // Isometric shear along +x going UP-RIGHT (matches reference "2" sloping up-right!)
                const px = originX + c * cellW + offX;
                const py = originY + r * cellH - Math.round(c * 2.0) + offY;

                if (z === 0)
                {
                    // Front face: rich warm orange-gold vertical gradient
                    const t = r / Math.max(1, rows - 1);
                    const rv = Math.round(255 - t * 14);
                    const gv = Math.round(176 - t * 38);
                    const bv = Math.round(28 - t * 14);
                    ctx.fillStyle = `rgb(${ rv }, ${ gv }, ${ bv })`;
                    ctx.fillRect(px, py, cellW, cellH);

                    // Bright top specular rim on front face top edges
                    if (!isFilled(r - 1, c))
                    {
                        ctx.fillStyle = '#ffe56b';
                        ctx.fillRect(px, py, cellW, 1);
                    }
                }
                else
                {
                    // Extruded top & left bevel surfaces
                    const exposedTop = !isFilled(r - 1, c);
                    const exposedLeft = !isFilled(r, c - 1);

                    if (exposedTop)
                    {
                        // Bright sunlit golden-yellow top surface
                        ctx.fillStyle = z > depthSteps - 2 ? '#ffe97d' : '#ffca38';
                    }
                    else if (exposedLeft)
                    {
                        // Shaded amber-orange left side face
                        ctx.fillStyle = '#d97a0c';
                    }
                    else
                    {
                        ctx.fillStyle = '#e88b12';
                    }
                    ctx.fillRect(px, py, cellW, cellH);
                }
            }
        }
    }

    // Apply crisp 2px dark-brown pixel outline around entire opaque silhouette (authentic Habbo pixel art)
    const imgData = ctx.getImageData(0, 0, width, height);
    const src = new Uint8ClampedArray(imgData.data);
    const dst = imgData.data;

    const alphaAt = (x: number, y: number) =>
    {
        if (x < 0 || y < 0 || x >= width || y >= height) return 0;
        return src[(y * width + x) * 4 + 3];
    };

    for (let y = 1; y < height - 1; y++)
    {
        for (let x = 1; x < width - 1; x++)
        {
            const idx = (y * width + x) * 4;
            if (src[idx + 3] > 0) continue;

            // Check 8-neighborhood (radius 1..2 for crisp bold pixel outline)
            let near = false;
            for (let dy = -2; dy <= 2 && !near; dy++)
            {
                for (let dx = -2; dx <= 2; dx++)
                {
                    if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
                    if (alphaAt(x + dx, y + dy) > 0)
                    {
                        near = true;
                        break;
                    }
                }
            }

            if (near)
            {
                dst[idx] = 74;      // #4a2700 dark brown outline
                dst[idx + 1] = 39;
                dst[idx + 2] = 0;
                dst[idx + 3] = 255;
            }
        }
    }

    // Subtle crisp inner bevel line between top yellow surface and front face
    ctx.putImageData(imgData, 0, 0);

    // Trim tightly around non-transparent pixels
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < height; y++)
    {
        for (let x = 0; x < width; x++)
        {
            if (dst[(y * width + x) * 4 + 3] > 0)
            {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }

    const tw = Math.max(1, maxX - minX + 1);
    const th = Math.max(1, maxY - minY + 1);
    const out = document.createElement('canvas');
    out.width = tw;
    out.height = th;
    const octx = out.getContext('2d');
    if (!octx) return canvas;
    octx.imageSmoothingEnabled = false;
    octx.drawImage(canvas, minX, minY, tw, th, 0, 0, tw, th);

    spriteCache.set(digit, out);
    return out;
}

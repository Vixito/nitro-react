const fs = require('fs');
const path = require('path');

const rendererRoot = path.join(__dirname, '..', 'node_modules', '@nitrots', 'nitro-renderer', 'src');

function patchFile(relPath, replacements) {
    const filePath = path.join(rendererRoot, relPath);
    if (!fs.existsSync(filePath)) {
        console.warn(`[patch-nitro-renderer] File not found, skipping: ${relPath}`);
        return;
    }

    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    for (const { label, target, replacement, check } of replacements) {
        if (check && content.includes(check)) {
            continue;
        }
        if (content.includes(target)) {
            content = content.replace(target, replacement);
            changed = true;
            console.log(`[patch-nitro-renderer] Applied: ${relPath} (${label})`);
        } else {
            console.warn(`[patch-nitro-renderer] Target not found in ${relPath} (${label})`);
        }
    }

    if (changed) {
        fs.writeFileSync(filePath, content, 'utf8');
    }
}

// 1. PlaneTextureCache: never return destroyed/invalid pooled RenderTextures
patchFile('pixi-proxy/RoomTextureUtils.ts', [
    {
        label: 'skip destroyed pooled RenderTexture',
        check: 'renderTexture.baseTexture?.destroyed',
        target: '        if(!renderTexture)\n        {\n            renderTexture = RenderTexture.create({',
        replacement: '        if(!renderTexture || !renderTexture.valid || renderTexture.baseTexture?.destroyed)\n        {\n            renderTexture = RenderTexture.create({',
    },
    {
        label: 'skip destroyed pooled RenderTexture (CRLF)',
        check: 'renderTexture.baseTexture?.destroyed',
        target: '        if(!renderTexture)\r\n        {\r\n            renderTexture = RenderTexture.create({',
        replacement: '        if(!renderTexture || !renderTexture.valid || renderTexture.baseTexture?.destroyed)\r\n        {\r\n            renderTexture = RenderTexture.create({',
    },
]);

// 2. RoomVisualization: preserve needsUpdate flag and dispose each plane properly (never clear shared rasterizer texture cache)
patchFile('nitro/room/object/visualization/room/RoomVisualization.ts', [
    {
        label: 'preserve needsUpdate when updateMasks runs',
        check: 'if(this.updateMasks(objectModel)) needsUpdate = true;',
        target: 'needsUpdate = this.updateMasks(objectModel);',
        replacement: 'if(this.updateMasks(objectModel)) needsUpdate = true;',
    },
    {
        label: 'do not short-circuit updatePlaneVisibility when updatePlaneTypes returns true',
        check: 'const visUpdated = this.updatePlaneVisibility',
        target: 'return (this.updatePlaneTypes(floorType, wallType, landscapeType) || this.updatePlaneVisibility(floorVisibility, wallVisibility, landscapeVisibility));',
        replacement: 'const typesUpdated = this.updatePlaneTypes(floorType, wallType, landscapeType);\n        const visUpdated = this.updatePlaneVisibility(floorVisibility, wallVisibility, landscapeVisibility);\n        return (typesUpdated || visUpdated);',
    },
    {
        label: 'do not throttle updatePlaneTexturesAndVisibilities when model changed',
        check: '(this.updateModelCounter === objectModel.updateCounter)',
        target: 'if(((time < (this._lastUpdateTime + this._updateIntervalTime)) && (!geometryUpdate)) && (!needsUpdate)) return;',
        replacement: 'if(((time < (this._lastUpdateTime + this._updateIntervalTime)) && (!geometryUpdate)) && (!needsUpdate) && (this.updateModelCounter === objectModel.updateCounter)) return;',
    },
    {
        label: 'fix clearPlanes pop/dispose (LF)',
        check: 'const plane = this._planes.pop();',
        target:
            '            while(this._planes.length)\n' +
            '            {\n' +
            '                const plane = this._planes[0];\n' +
            '\n' +
            '                if(plane) plane.dispose();\n' +
            '\n' +
            '                this._planes.pop();\n' +
            '            }\n' +
            '\n' +
            '            this._planes = [];\n' +
            '            this._planes = [];\n' +
            '        }\n' +
            '\n' +
            '        this._isPlaneSet = false;',
        replacement:
            '            while(this._planes.length)\n' +
            '            {\n' +
            '                const plane = this._planes.pop();\n' +
            '\n' +
            '                if(plane) plane.dispose();\n' +
            '            }\n' +
            '\n' +
            '            this._planes = [];\n' +
            '        }\n' +
            '\n' +
            '        this._isPlaneSet = false;',
    },
    {
        label: 'fix clearPlanes pop/dispose (CRLF)',
        check: 'const plane = this._planes.pop();',
        target:
            '            while(this._planes.length)\r\n' +
            '            {\r\n' +
            '                const plane = this._planes[0];\r\n' +
            '\r\n' +
            '                if(plane) plane.dispose();\r\n' +
            '\r\n' +
            '                this._planes.pop();\r\n' +
            '            }\r\n' +
            '\r\n' +
            '            this._planes = [];\r\n' +
            '            this._planes = [];\r\n' +
            '        }\r\n' +
            '\r\n' +
            '        this._isPlaneSet = false;',
        replacement:
            '            while(this._planes.length)\r\n' +
            '            {\r\n' +
            '                const plane = this._planes.pop();\r\n' +
            '\r\n' +
            '                if(plane) plane.dispose();\r\n' +
            '            }\r\n' +
            '\r\n' +
            '            this._planes = [];\r\n' +
            '        }\r\n' +
            '\r\n' +
            '        this._isPlaneSet = false;',
    },
]);

// 3. RoomPlane: do not destroy pooled mask RenderTexture on plane dispose, and resolve dynamic WebGL CONTEXT_UID
patchFile('nitro/room/object/visualization/room/RoomPlane.ts', [
    {
        label: 'keep pooled _maskBitmapData intact on plane dispose (LF)',
        check: '// pooled in PlaneTextureCache; cleared by RoomVisualization',
        target:
            '        if(this._maskBitmapData)\n' +
            '        {\n' +
            '            this._maskBitmapData.destroy(true);\n' +
            '\n' +
            '            this._maskBitmapData = null;\n' +
            '        }',
        replacement:
            '        if(this._maskBitmapData)\n' +
            '        {\n' +
            '            // pooled in PlaneTextureCache; cleared by RoomVisualization\n' +
            '            this._maskBitmapData = null;\n' +
            '        }',
    },
    {
        label: 'keep pooled _maskBitmapData intact on plane dispose (CRLF)',
        check: '// pooled in PlaneTextureCache; cleared by RoomVisualization',
        target:
            '        if(this._maskBitmapData)\r\n' +
            '        {\r\n' +
            '            this._maskBitmapData.destroy(true);\r\n' +
            '\r\n' +
            '            this._maskBitmapData = null;\r\n' +
            '        }',
        replacement:
            '        if(this._maskBitmapData)\r\n' +
            '        {\r\n' +
            '            // pooled in PlaneTextureCache; cleared by RoomVisualization\r\n' +
            '            this._maskBitmapData = null;\r\n' +
            '        }',
    },
    {
        label: 'dynamic CONTEXT_UID lookup in combineTextureMask',
        check: 'renderer?.CONTEXT_UID',
        target:
            "        const canvaGLTexture = canvas.baseTexture._glTextures['1']?.texture;\n" +
            '        const gl = (PixiApplicationProxy.instance.renderer as Renderer)?.gl;',
        replacement:
            '        const renderer = (PixiApplicationProxy.instance.renderer as Renderer);\n' +
            '        const glTextures = canvas.baseTexture._glTextures;\n' +
            "        const canvaGLTexture = (glTextures?.[renderer?.CONTEXT_UID] || glTextures?.['1'] || Object.values(glTextures || {})[0])?.texture;\n" +
            '        const gl = renderer?.gl;',
    },
    {
        label: 'dynamic CONTEXT_UID lookup in combineTextureMask (CRLF)',
        check: 'renderer?.CONTEXT_UID',
        target:
            "        const canvaGLTexture = canvas.baseTexture._glTextures['1']?.texture;\r\n" +
            '        const gl = (PixiApplicationProxy.instance.renderer as Renderer)?.gl;',
        replacement:
            '        const renderer = (PixiApplicationProxy.instance.renderer as Renderer);\r\n' +
            '        const glTextures = canvas.baseTexture._glTextures;\r\n' +
            "        const canvaGLTexture = (glTextures?.[renderer?.CONTEXT_UID] || glTextures?.['1'] || Object.values(glTextures || {})[0])?.texture;\r\n" +
            '        const gl = renderer?.gl;',
    },
]);

// 4. GraphicAssetPalette: dynamic WebGL CONTEXT_UID lookup
patchFile('api/asset/GraphicAssetPalette.ts', [
    {
        label: 'dynamic CONTEXT_UID lookup in applyPalette',
        check: 'renderer?.CONTEXT_UID',
        target:
            "        const canvaGLTexture = renderTexture.baseTexture._glTextures['1']?.texture;\n" +
            '        const gl = (PixiApplicationProxy.instance.renderer as Renderer)?.gl;',
        replacement:
            '        const renderer = (PixiApplicationProxy.instance.renderer as Renderer);\n' +
            '        const glTextures = renderTexture.baseTexture._glTextures;\n' +
            "        const canvaGLTexture = (glTextures?.[renderer?.CONTEXT_UID] || glTextures?.['1'] || Object.values(glTextures || {})[0])?.texture;\n" +
            '        const gl = renderer?.gl;',
    },
    {
        label: 'dynamic CONTEXT_UID lookup in applyPalette (CRLF)',
        check: 'renderer?.CONTEXT_UID',
        target:
            "        const canvaGLTexture = renderTexture.baseTexture._glTextures['1']?.texture;\r\n" +
            '        const gl = (PixiApplicationProxy.instance.renderer as Renderer)?.gl;',
        replacement:
            '        const renderer = (PixiApplicationProxy.instance.renderer as Renderer);\r\n' +
            '        const glTextures = renderTexture.baseTexture._glTextures;\r\n' +
            "        const canvaGLTexture = (glTextures?.[renderer?.CONTEXT_UID] || glTextures?.['1'] || Object.values(glTextures || {})[0])?.texture;\r\n" +
            '        const gl = renderer?.gl;',
    },
]);

// 5. Allow committing a floor item when its placement preview receives the click
patchFile('nitro/room/RoomObjectEventHandler.ts', [
    {
        label: 'place floor furniture when clicking its preview',
        check: 'event.objectId === selectedData.id',
        target:
            '                else if(category === RoomObjectCategory.UNIT)\n' +
            '                {\n' +
            '                    switch(event.objectType)',
        replacement:
            '                else if(category === RoomObjectCategory.FLOOR && selectedData && selectedData.category === RoomObjectCategory.FLOOR && event.objectId === selectedData.id)\n' +
            '                {\n' +
            '                    this.placeObject(roomId, (event instanceof RoomObjectTileMouseEvent), false);\n' +
            '                }\n' +
            '\n' +
            '                else if(category === RoomObjectCategory.UNIT)\n' +
            '                {\n' +
            '                    switch(event.objectType)',
    },
    {
        label: 'place floor furniture when clicking its preview (CRLF)',
        check: 'event.objectId === selectedData.id',
        target:
            '                else if(category === RoomObjectCategory.UNIT)\r\n' +
            '                {\r\n' +
            '                    switch(event.objectType)',
        replacement:
            '                else if(category === RoomObjectCategory.FLOOR && selectedData && selectedData.category === RoomObjectCategory.FLOOR && event.objectId === selectedData.id)\r\n' +
            '                {\r\n' +
            '                    this.placeObject(roomId, (event instanceof RoomObjectTileMouseEvent), false);\r\n' +
            '                }\r\n' +
            '\r\n' +
            '                else if(category === RoomObjectCategory.UNIT)\r\n' +
            '                {\r\n' +
            '                    switch(event.objectType)',
    },
]);

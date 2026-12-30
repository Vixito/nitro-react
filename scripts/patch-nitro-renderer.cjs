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

// 6. AssetManager: retry transient HTTP/network failures and never report non-200 single-asset errors as success
{
    const assetManagerNewHead =
        '    public async downloadAssets(urls: string[]): Promise<boolean>\n' +
        '    {\n' +
        '        if(!urls || !urls.length) return Promise.resolve(true);\n' +
        '\n' +
        '        const isSingleAsset = (urls.length === 1);\n' +
        '        let allOk = true;\n' +
        '\n' +
        '        try\n' +
        '        {\n' +
        '            for(const url of urls)\n' +
        '            {\n' +
        '                let response: Response = null;\n' +
        '\n' +
        '                for(let attempt = 0; attempt < 3; attempt++)\n' +
        '                {\n' +
        '                    try\n' +
        '                    {\n' +
        '                        response = await fetch(url);\n' +
        '                    }\n' +
        '                    catch (_)\n' +
        '                    {\n' +
        '                        response = null;\n' +
        '                    }\n' +
        '\n' +
        '                    if(response && response.status === 200) break;\n' +
        '\n' +
        '                    const isTransient = (!response || (response.status === 429) || (response.status >= 500));\n' +
        '\n' +
        '                    if(!isTransient || (attempt === 2)) break;\n' +
        '\n' +
        '                    const retryAfterSec = response ? parseInt(response.headers.get(\'Retry-After\') || \'0\', 10) : 0;\n' +
        '                    const delayMs = retryAfterSec > 0 ? Math.min(3000, retryAfterSec * 1000) : (attempt === 0 ? 350 : 1000);\n' +
        '\n' +
        '                    await new Promise(resolve => setTimeout(resolve, delayMs));\n' +
        '                }\n' +
        '\n' +
        '                if(!response || (response.status !== 200))\n' +
        '                {\n' +
        '                    if(!response || (response.status !== 404)) allOk = false;\n' +
        '\n' +
        '                    continue;\n' +
        '                }\n' +
        '\n' +
        '                let contentType = \'application/octet-stream\';\n' +
        '\n' +
        '                if(response.headers.has(\'Content-Type\'))\n' +
        '                {\n' +
        '                    contentType = response.headers.get(\'Content-Type\').split(\';\')[0].trim().toLowerCase();\n' +
        '                }';

    const assetManagerOldHeadLF =
        '    public async downloadAssets(urls: string[]): Promise<boolean>\n' +
        '    {\n' +
        '        if(!urls || !urls.length) return Promise.resolve(true);\n' +
        '\n' +
        '        try\n' +
        '        {\n' +
        '            for(const url of urls)\n' +
        '            {\n' +
        '                const response = await fetch(url);\n' +
        '\n' +
        '                if(response.status !== 200) continue;\n' +
        '\n' +
        '                let contentType = \'application/octet-stream\';\n' +
        '\n' +
        '                if(response.headers.has(\'Content-Type\'))\n' +
        '                {\n' +
        '                    contentType = response.headers.get(\'Content-Type\');\n' +
        '                }';

    const assetManagerOldHeadCRLF = assetManagerOldHeadLF.replace(/\n/g, '\r\n');

    patchFile('api/asset/AssetManager.ts', [
        {
            label: 'retry transient failures and validate status/content-type (LF)',
            check: 'const isSingleAsset = (urls.length === 1);',
            target: assetManagerOldHeadLF,
            replacement: assetManagerNewHead,
        },
        {
            label: 'retry transient failures and validate status/content-type (CRLF)',
            check: 'const isSingleAsset = (urls.length === 1);',
            target: assetManagerOldHeadCRLF,
            replacement: assetManagerNewHead,
        },
        {
            label: 'reject unexpected content-type and return allOk for single asset (LF)',
            check: 'return Promise.resolve(isSingleAsset ? allOk : true);',
            target:
                '                        break;\n' +
                '                    }\n' +
                '                }\n' +
                '            }\n' +
                '\n' +
                '            return Promise.resolve(true);',
            replacement:
                '                        break;\n' +
                '                    }\n' +
                '                    default:\n' +
                '                        allOk = false;\n' +
                '                        break;\n' +
                '                }\n' +
                '            }\n' +
                '\n' +
                '            return Promise.resolve(isSingleAsset ? allOk : true);',
        },
        {
            label: 'reject unexpected content-type and return allOk for single asset (CRLF)',
            check: 'return Promise.resolve(isSingleAsset ? allOk : true);',
            target:
                '                        break;\r\n' +
                '                    }\r\n' +
                '                }\r\n' +
                '            }\r\n' +
                '\r\n' +
                '            return Promise.resolve(true);',
            replacement:
                '                        break;\n' +
                '                    }\n' +
                '                    default:\n' +
                '                        allOk = false;\n' +
                '                        break;\n' +
                '                }\n' +
                '            }\n' +
                '\n' +
                '            return Promise.resolve(isSingleAsset ? allOk : true);',
        },
    ]);
}

// 7. AvatarAssetDownloadLibrary: reset state to NOT_LOADED on failed download so it can retry
patchFile('nitro/avatar/AvatarAssetDownloadLibrary.ts', [
    {
        label: 'reset state to NOT_LOADED on download failure (LF)',
        check: 'if(!status)\n        {\n            this._state = AvatarAssetDownloadLibrary.NOT_LOADED;',
        target:
            '        const status = await this._assets.downloadAsset(this._downloadUrl);\n' +
            '\n' +
            '        if(!status) return;',
        replacement:
            '        const status = await this._assets.downloadAsset(this._downloadUrl);\n' +
            '\n' +
            '        if(!status)\n' +
            '        {\n' +
            '            this._state = AvatarAssetDownloadLibrary.NOT_LOADED;\n' +
            '\n' +
            '            return;\n' +
            '        }',
    },
    {
        label: 'reset state to NOT_LOADED on download failure (CRLF)',
        check: 'if(!status)\n        {\n            this._state = AvatarAssetDownloadLibrary.NOT_LOADED;',
        target:
            '        const status = await this._assets.downloadAsset(this._downloadUrl);\r\n' +
            '\r\n' +
            '        if(!status) return;',
        replacement:
            '        const status = await this._assets.downloadAsset(this._downloadUrl);\n' +
            '\n' +
            '        if(!status)\n' +
            '        {\n' +
            '            this._state = AvatarAssetDownloadLibrary.NOT_LOADED;\n' +
            '\n' +
            '            return;\n' +
            '        }',
    },
]);

// 8. AvatarAssetDownloadManager: always release _currentDownloads slot when download finishes or fails
patchFile('nitro/avatar/AvatarAssetDownloadManager.ts', [
    {
        label: 'cleanup _currentDownloads in finally (LF)',
        check: 'Promise.resolve(library.downloadAsset()).finally',
        target:
            '            const library = this._pendingDownloadQueue[0];\n' +
            '\n' +
            '            library.downloadAsset();\n' +
            '\n' +
            '            this._currentDownloads.push(this._pendingDownloadQueue.shift());',
        replacement:
            '            const library = this._pendingDownloadQueue.shift();\n' +
            '\n' +
            '            this._currentDownloads.push(library);\n' +
            '\n' +
            '            Promise.resolve(library.downloadAsset()).finally(() =>\n' +
            '            {\n' +
            '                const idx = this._currentDownloads.indexOf(library);\n' +
            '\n' +
            '                if(idx >= 0) this._currentDownloads.splice(idx, 1);\n' +
            '            });',
    },
    {
        label: 'cleanup _currentDownloads in finally (CRLF)',
        check: 'Promise.resolve(library.downloadAsset()).finally',
        target:
            '            const library = this._pendingDownloadQueue[0];\r\n' +
            '\r\n' +
            '            library.downloadAsset();\r\n' +
            '\r\n' +
            '            this._currentDownloads.push(this._pendingDownloadQueue.shift());',
        replacement:
            '            const library = this._pendingDownloadQueue.shift();\n' +
            '\n' +
            '            this._currentDownloads.push(library);\n' +
            '\n' +
            '            Promise.resolve(library.downloadAsset()).finally(() =>\n' +
            '            {\n' +
            '                const idx = this._currentDownloads.indexOf(library);\n' +
            '\n' +
            '                if(idx >= 0) this._currentDownloads.splice(idx, 1);\n' +
            '            });',
    },
]);

// 9. EffectAssetDownloadLibrary: reset state to NOT_LOADED on failed download so it can retry
patchFile('nitro/avatar/EffectAssetDownloadLibrary.ts', [
    {
        label: 'reset state to NOT_LOADED on download failure (LF)',
        check: 'if(!status)\n        {\n            this._state = EffectAssetDownloadLibrary.NOT_LOADED;',
        target:
            '        const status = await this._assets.downloadAsset(this._downloadUrl);\n' +
            '\n' +
            '        if(!status) return;',
        replacement:
            '        const status = await this._assets.downloadAsset(this._downloadUrl);\n' +
            '\n' +
            '        if(!status)\n' +
            '        {\n' +
            '            this._state = EffectAssetDownloadLibrary.NOT_LOADED;\n' +
            '\n' +
            '            return;\n' +
            '        }',
    },
    {
        label: 'reset state to NOT_LOADED on download failure (CRLF)',
        check: 'if(!status)\n        {\n            this._state = EffectAssetDownloadLibrary.NOT_LOADED;',
        target:
            '        const status = await this._assets.downloadAsset(this._downloadUrl);\r\n' +
            '\r\n' +
            '        if(!status) return;',
        replacement:
            '        const status = await this._assets.downloadAsset(this._downloadUrl);\n' +
            '\n' +
            '        if(!status)\n' +
            '        {\n' +
            '            this._state = EffectAssetDownloadLibrary.NOT_LOADED;\n' +
            '\n' +
            '            return;\n' +
            '        }',
    },
]);

// 10. EffectAssetDownloadManager: always release _currentDownloads slot when download finishes or fails
patchFile('nitro/avatar/EffectAssetDownloadManager.ts', [
    {
        label: 'cleanup _currentDownloads in finally (LF)',
        check: 'Promise.resolve(library.downloadAsset()).finally',
        target:
            '            const library = this._pendingDownloadQueue[0];\n' +
            '\n' +
            '            library.downloadAsset();\n' +
            '\n' +
            '            this._currentDownloads.push(this._pendingDownloadQueue.shift());',
        replacement:
            '            const library = this._pendingDownloadQueue.shift();\n' +
            '\n' +
            '            this._currentDownloads.push(library);\n' +
            '\n' +
            '            Promise.resolve(library.downloadAsset()).finally(() =>\n' +
            '            {\n' +
            '                const idx = this._currentDownloads.indexOf(library);\n' +
            '\n' +
            '                if(idx >= 0) this._currentDownloads.splice(idx, 1);\n' +
            '            });',
    },
    {
        label: 'cleanup _currentDownloads in finally (CRLF)',
        check: 'Promise.resolve(library.downloadAsset()).finally',
        target:
            '            const library = this._pendingDownloadQueue[0];\r\n' +
            '\r\n' +
            '            library.downloadAsset();\r\n' +
            '\r\n' +
            '            this._currentDownloads.push(this._pendingDownloadQueue.shift());',
        replacement:
            '            const library = this._pendingDownloadQueue.shift();\n' +
            '\n' +
            '            this._currentDownloads.push(library);\n' +
            '\n' +
            '            Promise.resolve(library.downloadAsset()).finally(() =>\n' +
            '            {\n' +
            '                const idx = this._currentDownloads.indexOf(library);\n' +
            '\n' +
            '                if(idx >= 0) this._currentDownloads.splice(idx, 1);\n' +
            '            });',
    },
]);

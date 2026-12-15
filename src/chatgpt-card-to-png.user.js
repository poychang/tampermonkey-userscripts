// ==UserScript==
// @name         ChatGPT Card to PNG
// @namespace    https://chatgpt.com/
// @version      1.0.5
// @description  Export a hovered ChatGPT card/box or a manually selected DOM element as a transparent PNG, automatically removing edge-connected background pixels.
// @license      MIT
// @homepage     https://blog.poychang.net/
// @homepageURL  https://blog.poychang.net/
// @website      https://www.facebook.com/poychang.tech
// @source       https://github.com/poychang/tampermonkey-userscripts/raw/main/src/chatgpt-card-to-png.user.js
// @namespace    https://github.com/poychang/tampermonkey-userscripts/raw/main/src/chatgpt-card-to-png.user.js
// @match        https://chatgpt.com/*
// @match        https://chat.openai.com/*
// @require      https://cdn.jsdelivr.net/npm/html-to-image@1.11.13/dist/html-to-image.min.js
// @grant        GM_registerMenuCommand
// @grant        GM.registerMenuCommand
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    const CONFIG = {
        selector: '[data-d-component="card"], [data-d-component="box"]',
        pixelRatio: 3,
        maxPixels: 32_000_000,
        maxDimension: 8192,
        // Remove the selected root background, but preserve child backgrounds.
        transparent: true,
    };

    let target = null;
    let picking = false;
    let busy = false;
    let hideTimer;

    // Keep the controls outside the captured element and isolate their styles.
    const host = document.createElement('div');
    host.style.cssText = 'all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important;';
    document.body.append(host);
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
        <style>
            #outline { position:fixed; display:none; border:2px solid #10a37f;
                border-radius:8px; box-sizing:border-box; pointer-events:none; }
            #toolbar { position:fixed; display:none; pointer-events:auto; gap:4px; }
            button { font:600 12px/1.4 system-ui,sans-serif; color:#fff;
                background:#087e63; border:1px solid #ffffff44; border-radius:7px;
                padding:6px 10px; cursor:pointer; box-shadow:0 2px 8px #0003; }
            button:disabled { opacity:.7; cursor:wait; }
            #toast { position:fixed; bottom:24px; left:50%; transform:translateX(-50%);
                max-width:85vw; padding:10px 16px; border-radius:8px;
                background:#222; color:#fff; font:13px/1.5 system-ui,sans-serif;
                box-shadow:0 3px 12px #0004; display:none; pointer-events:none; }
        </style>
        <div id="outline"></div>
        <div id="toolbar"><button type="button" id="download" title="Shift + 移動滑鼠：選取內層元件">下載 PNG</button></div>
        <div id="toast" role="status"></div>`;

    const outline = shadow.getElementById('outline');
    const toolbar = shadow.getElementById('toolbar');
    const button = shadow.getElementById('download');
    const toast = shadow.getElementById('toast');
    let toastTimer;

    function notify(message) {
        clearTimeout(toastTimer);
        toast.textContent = message;
        toast.style.display = 'block';
        toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 4500);
    }

    function hide() {
        target = null;
        outline.style.display = 'none';
        toolbar.style.display = 'none';
    }

    function position() {
        if (!target?.isConnected) { hide(); return; }
        const r = target.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight ||
            r.right <= 0 || r.left >= innerWidth) {
            outline.style.display = toolbar.style.display = 'none';
            return;
        }
        Object.assign(outline.style, {
            display: 'block', left: `${r.left}px`, top: `${r.top}px`,
            width: `${r.width}px`, height: `${r.height}px`,
        });
        toolbar.style.display = picking ? 'none' : 'flex';
        if (!picking) {
            const w = toolbar.offsetWidth;
            toolbar.style.left = `${Math.max(4, Math.min(r.right - w - 6, innerWidth - w - 4))}px`;
            toolbar.style.top = `${Math.max(4, Math.min(r.top + 6, innerHeight - toolbar.offsetHeight - 4))}px`;
        }
    }

    function choose(element) {
        if (element !== target) target = element;
        position();
    }

    function scheduleHide() {
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
            if (!busy && !picking && !toolbar.matches(':hover') && !target?.matches(':hover')) hide();
        }, 180);
    }

    // Prefer the enclosing card; otherwise select the outermost box in the
    // same component branch. Shift+hover lets you select the nearest box/card.
    function findComponent(element, innermost = false) {
        const nearest = element.closest(CONFIG.selector);
        if (!nearest || innermost || nearest.getAttribute('data-d-component') === 'card') return nearest;
        const boundary = nearest.closest('[data-message-author-role], [data-testid^="conversation-turn-"]');
        let outer = nearest;
        for (let parent = nearest.parentElement; parent && parent !== boundary;
            parent = parent.parentElement) {
            if (parent === document.body || parent === document.documentElement) break;
            if (parent.matches(CONFIG.selector)) {
                if (parent.getAttribute('data-d-component') === 'card') return parent;
                outer = parent;
            }
            // Don't walk through unrelated enclosing component groups.
            else if (parent.hasAttribute('data-d-component')) break;
        }
        return outer;
    }

    // Event delegation also handles components that appear after the page loads.
    document.addEventListener('pointermove', (event) => {
        if (busy || event.composedPath().includes(host)) return;
        const el = event.target;
        if (!(el instanceof Element)) return;
        const candidate = picking
            ? (el instanceof HTMLElement ? el : el.closest('svg')?.parentElement)
            : findComponent(el, event.shiftKey);
        if (candidate instanceof HTMLElement && candidate !== document.body && candidate !== document.documentElement) {
            clearTimeout(hideTimer);
            choose(candidate);
        } else if (!picking) {
            scheduleHide();
        } else {
            hide();
        }
    }, { passive: true });

    toolbar.addEventListener('pointerenter', () => clearTimeout(hideTimer));
    toolbar.addEventListener('pointerleave', scheduleHide);
    window.addEventListener('scroll', position, { capture: true, passive: true });
    window.addEventListener('resize', position, { passive: true });

    function startPicking() {
        if (busy) return;
        hide();
        picking = true;
        notify('移動滑鼠選取元素，點擊元素下載；Esc 取消。');
    }

    // The menu is optional: do not interrupt initialization if unavailable.
    const menuLabel = '選取任意網頁元素並下載 PNG (Alt+Shift+P)';
    try {
        if (typeof GM_registerMenuCommand === 'function') {
            GM_registerMenuCommand(menuLabel, startPicking);
        } else if (typeof GM !== 'undefined' && typeof GM.registerMenuCommand === 'function') {
            Promise.resolve(GM.registerMenuCommand(menuLabel, startPicking))
                .catch(error => console.warn('[ChatGPT Card to PNG] Menu unavailable:', error));
        }
    } catch (error) {
        console.warn('[ChatGPT Card to PNG] Menu unavailable:', error);
    }

    document.addEventListener('keydown', (event) => {
        if (event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey &&
            event.code === 'KeyP' && !event.repeat && !event.isComposing) {
            event.preventDefault();
            event.stopPropagation();
            startPicking();
            return;
        }
        if (event.key === 'Escape' && picking) {
            picking = false;
            hide();
            notify('已取消選取');
        }
    }, true);

    document.addEventListener('click', (event) => {
        if (!picking || event.composedPath().includes(host)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        const selected = target;
        picking = false;
        if (selected?.isConnected) void capture(selected);
        else hide();
    }, true);

    button.addEventListener('click', (event) => {
        event.stopPropagation();
        if (target) void capture(target);
    });

    // Only remove fully opaque pixels of a single exact RGB color that
    // appears in at least two corners and is connected to the image edge.
    // Scanline flood fill avoids allocating a full-image visited/queue array.
    function clearEdgeBackground(canvas) {
        const w = canvas.width, h = canvas.height;
        const ctx = canvas.getContext('2d');
        const img = ctx.getImageData(0, 0, w, h);
        const data = img.data;
        const corners = [...new Set([0, w - 1, (h - 1) * w, w * h - 1])];
        const counts = new Map();
        for (const pixel of corners) {
            const i = pixel * 4;
            if (data[i + 3] !== 255) continue;
            const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
            counts.set(key, (counts.get(key) || 0) + 1);
        }
        const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
        if (!ranked.length || ranked[0][1] < 2 || ranked[1]?.[1] === ranked[0][1]) {
            return { removed: 0, reason: '找不到明確的共同角落底色' };
        }
        const color = ranked[0][0];
        const r = color >> 16, g = (color >> 8) & 255, b = color & 255;
        const matches = (p) => {
            const i = p * 4;
            return data[i + 3] === 255 && data[i] === r && data[i + 1] === g && data[i + 2] === b;
        };
        let removed = 0;
        const stack = [];
        function fill(seed) {
            if (!matches(seed)) return;
            stack.push(seed);
            while (stack.length) {
                const p = stack.pop();
                if (!matches(p)) continue;
                const y = Math.floor(p / w), base = y * w;
                let left = p % w, right = left;
                while (left > 0 && matches(base + left - 1)) left--;
                while (right + 1 < w && matches(base + right + 1)) right++;
                for (let x = left; x <= right; x++) {
                    data[(base + x) * 4 + 3] = 0;
                    removed++;
                }
                for (const ny of [y - 1, y + 1]) {
                    if (ny < 0 || ny >= h) continue;
                    const nb = ny * w;
                    let inRun = false;
                    for (let x = left; x <= right; x++) {
                        if (matches(nb + x)) {
                            if (!inRun) stack.push(nb + x);
                            inRun = true;
                        } else inRun = false;
                    }
                }
            }
        }
        for (let x = 0; x < w; x++) { fill(x); fill((h - 1) * w + x); }
        for (let y = 1; y + 1 < h; y++) { fill(y * w); fill(y * w + w - 1); }
        // A fully uniform image would become empty; keep it unchanged.
        if (removed === w * h) return { removed: 0, reason: '整張圖片皆為同一底色，未修改' };
        if (removed) ctx.putImageData(img, 0, 0);
        return { removed, color: '#' + color.toString(16).padStart(6, '0') };
    }

    function getBackground(element) {
        // Composite behind the exported card, rather than modifying its CSS.
        // Use the nearest opaque ancestor color; fall back to the page theme.
        const ctx = document.createElement('canvas').getContext('2d');
        const isDark = getComputedStyle(document.documentElement).colorScheme.includes('dark') &&
            !getComputedStyle(document.documentElement).colorScheme.includes('light');
        for (let node = element.parentElement; node; node = node.parentElement) {
            const color = getComputedStyle(node).backgroundColor;
            if (!color || color === 'transparent') continue;
            // Canvas normalizes modern CSS colors and lets us inspect opacity.
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = 'transparent';
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
            if (ctx.getImageData(0, 0, 1, 1).data[3] === 255) return color;
        }
        return isDark || document.documentElement.classList.contains('dark') ? '#212121' : '#ffffff';
    }

    function filename(element) {
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        const kind = (element.getAttribute('data-d-component') || 'element').replace(/[^a-z0-9_-]/gi, '-');
        return `chatgpt-${kind}-${stamp}.png`;
    }

    function download(blob, name) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30_000);
    }

    function canvasBlob(canvas) {
        return new Promise((resolve, reject) => {
            canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG 編碼失敗')), 'image/png');
        });
    }

    function getCaptureGeometry(element) {
        const rect = element.getBoundingClientRect();
        const css = getComputedStyle(element);
        const px = value => Number.parseFloat(value) || 0;
        // Computed width/height describe the untransformed layout. Convert
        // content-box to border-box before passing sizes to html-to-image.
        const horizontal = px(css.paddingLeft) + px(css.paddingRight) +
            px(css.borderLeftWidth) + px(css.borderRightWidth);
        const vertical = px(css.paddingTop) + px(css.paddingBottom) +
            px(css.borderTopWidth) + px(css.borderBottomWidth);
        const layoutWidth = Number.parseFloat(css.width);
        const layoutHeight = Number.parseFloat(css.height);
        const contentBox = css.boxSizing !== 'border-box';
        const width = Math.ceil(Number.isFinite(layoutWidth) && css.display !== 'inline'
            ? layoutWidth + (contentBox ? horizontal : 0) : element.offsetWidth || rect.width);
        const height = Math.ceil(Number.isFinite(layoutHeight) && css.display !== 'inline'
            ? layoutHeight + (contentBox ? vertical : 0) : element.offsetHeight || rect.height);
        return { width, height, css };
    }

    function captureOptions(geometry, pixelRatio) {
        const { width, height, css } = geometry;
        return {
            width, height, pixelRatio,
            filter: node => node !== host,
            cacheBust: false,
            preferredFontFormat: 'woff2',
            // These overrides affect the exported clone only. The SVG viewport
            // starts at (0, 0), so margins and original offsets must not move it.
            style: {
                // Only the root clone is affected; child backgrounds are retained.
                ...(CONFIG.transparent ? {
                    backgroundColor: 'transparent',
                    backgroundImage: 'none',
                } : {}),
                boxSizing: 'border-box',
                width: `${width}px`, height: `${height}px`,
                minWidth: '0px', minHeight: '0px',
                maxWidth: 'none', maxHeight: 'none',
                inlineSize: css.writingMode.startsWith('horizontal') ? `${width}px` : `${height}px`,
                blockSize: css.writingMode.startsWith('horizontal') ? `${height}px` : `${width}px`,
                minInlineSize: '0px', minBlockSize: '0px',
                maxInlineSize: 'none', maxBlockSize: 'none',
                margin: '0px', marginBlock: '0px', marginInline: '0px',
                position: 'relative', inset: 'auto', insetBlock: 'auto', insetInline: 'auto',
                top: 'auto', right: 'auto', bottom: 'auto', left: 'auto',
                transform: 'none', translate: 'none', rotate: 'none', scale: 'none',
                float: 'none', flex: 'none', alignSelf: 'auto', justifySelf: 'auto',
                ...(css.display === 'inline' ? { display: 'inline-block' } : {}),
            },
        };
    }

    async function capture(element) {
        if (busy || !element.isConnected) return;
        busy = true;
        clearTimeout(hideTimer);
        button.disabled = true;
        button.textContent = '處理中…';
        outline.style.display = toolbar.style.display = 'none';
        try {
            if (typeof htmlToImage === 'undefined' || typeof htmlToImage.toCanvas !== 'function') {
                throw new Error('html-to-image 未載入，請檢查 Tampermonkey 的 @require 設定');
            }
            if (document.fonts) {
                await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]);
            }
            const geometry = getCaptureGeometry(element);
            const { width, height } = geometry;
            if (!width || !height) throw new Error('選取元素沒有可見尺寸');
            const ratio = Math.min(CONFIG.pixelRatio,
                CONFIG.maxDimension / Math.max(width, height),
                Math.sqrt(CONFIG.maxPixels / (width * height)));
            const background = CONFIG.transparent ? null : getBackground(element);
            const name = filename(element);
            const options = captureOptions(geometry, ratio);
            const canvas = await htmlToImage.toCanvas(element, options);
            console.debug('[ChatGPT Card to PNG] Capture:', {
                component: element.getAttribute('data-d-component'),
                width, height, ratio, outputWidth: canvas.width, outputHeight: canvas.height,
                transparent: CONFIG.transparent,
                originalBackgroundColor: geometry.css.backgroundColor,
                originalBoxSizing: geometry.css.boxSizing,
                originalMarginTop: geometry.css.marginTop,
                originalPaddingTop: geometry.css.paddingTop,
            });
            if (!canvas.width || !canvas.height) throw new Error('輸出圖片尺寸為零');
            if (background) {
                const ctx = canvas.getContext('2d');
                ctx.save();
                ctx.globalCompositeOperation = 'destination-over';
                ctx.fillStyle = background;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.restore();
            }
            const result = clearEdgeBackground(canvas);
            if (result) console.debug('[ChatGPT Card to PNG] Edge cleanup:', result);
            download(await canvasBlob(canvas), name.replace(/\.png$/, '-transparent.png'));
            const detail = result.removed ? `；移除 ${result.removed.toLocaleString()} 像素（${result.color}）` : `；${result.reason || '無底色可移除'}`;
            notify(`已觸發下載：${canvas.width} × ${canvas.height} PNG${detail}`);
        } catch (error) {
            console.error('[ChatGPT Card to PNG]', error);
            notify(`匯出失敗：${error?.message || error}`);
        } finally {
            busy = false;
            button.disabled = false;
            button.textContent = '下載 PNG';
            hide();
        }
    }
})();

// 三国演义：命运档案馆 — D3风格力导向关系图（纯原生JS+SVG，零依赖，支持离线）
// 完整替代 Canvas 版本：节点可拖拽、悬停关系标签、聚焦动画、点击打开卷宗

(function () {
    'use strict';

    // ── 力导向物理模拟 ──────────────────────────────────────────────
    class ForceSimulation {
        constructor(nodes, edges) {
            this.nodes = nodes.map((n, i) => ({ ...n, vx: 0, vy: 0, fx: null, fy: null }));
            this.edges = edges;
            this.alpha = 1;
            this.alphaDecay = 0.0228;
            this.alphaMin = 0.001;
            this.velocityDecay = 0.4;
            this.width = 1000;
            this.height = 420;
            this.repulsionStrength = -280;   // 可按视口调（移动端更小）
            this.linkDistance = 120;
            this.running = false;
            this.tickCb = null;
        }

        // 斥力（节点间）
        _applyRepulsion() {
            const strength = this.repulsionStrength;
            const nodes = this.nodes;
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const a = nodes[i], b = nodes[j];
                    let dx = b.x - a.x, dy = b.y - a.y;
                    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                    const force = (strength * this.alpha) / (dist * dist) * dist;
                    a.vx -= (dx / dist) * force / dist;
                    a.vy -= (dy / dist) * force / dist;
                    b.vx += (dx / dist) * force / dist;
                    b.vy += (dy / dist) * force / dist;
                }
            }
        }

        // 引力（连边）
        _applyLinks() {
            const nodeMap = Object.fromEntries(this.nodes.map(n => [n.id, n]));
            const strength = 0.3;
            const distance = this.linkDistance;
            this.edges.forEach(e => {
                const a = nodeMap[e.from], b = nodeMap[e.to];
                if (!a || !b) return;
                let dx = b.x - a.x, dy = b.y - a.y;
                const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                const force = (dist - distance) * strength * this.alpha;
                const fx = dx / dist * force;
                const fy = dy / dist * force;
                a.vx += fx; a.vy += fy;
                b.vx -= fx; b.vy -= fy;
            });
        }

        // 中心引力
        _applyCenter() {
            const cx = this.width / 2, cy = this.height / 2;
            const strength = 0.05;
            this.nodes.forEach(n => {
                n.vx += (cx - n.x) * strength * this.alpha;
                n.vy += (cy - n.y) * strength * this.alpha;
            });
        }

        // 派系锚力
        _applyFactionAnchor() {
            const ANCHORS = {
                '蜀': { x: this.width * 0.22, y: this.height * 0.42 },
                '魏': { x: this.width * 0.76, y: this.height * 0.30 },
                '吴': { x: this.width * 0.65, y: this.height * 0.72 },
                '群雄': { x: this.width * 0.20, y: this.height * 0.75 }
            };
            const strength = 0.08;
            this.nodes.forEach(n => {
                const a = ANCHORS[n.faction];
                if (!a) return;
                n.vx += (a.x - n.x) * strength * this.alpha;
                n.vy += (a.y - n.y) * strength * this.alpha;
            });
        }

        tick() {
            if (this.alpha < this.alphaMin) { this.running = false; return; }
            this.alpha -= this.alpha * this.alphaDecay;
            this._applyRepulsion();
            this._applyLinks();
            this._applyFactionAnchor();
            this._applyCenter();
            this.nodes.forEach(n => {
                if (n.fx != null) { n.x = n.fx; n.vx = 0; return; }
                if (n.fy != null) { n.y = n.fy; n.vy = 0; return; }
                n.vx *= this.velocityDecay;
                n.vy *= this.velocityDecay;
                n.x = Math.max(20, Math.min(this.width - 20, n.x + n.vx));
                n.y = Math.max(20, Math.min(this.height - 20, n.y + n.vy));
            });
            this.tickCb?.();
        }

        start() {
            this.running = true;
            const loop = () => {
                if (!this.running) return;
                this.tick();
                if (this.running) requestAnimationFrame(loop);
            };
            requestAnimationFrame(loop);
        }

        restart() { this.alpha = 0.3; this.running = true; this.start(); }
        stop() { this.running = false; }
    }

    // ── SVG渲染器 ──────────────────────────────────────────────────
    const NS = 'http://www.w3.org/2000/svg';

    const FACTION_COLOR = {
        '蜀': '#C5A26E',
        '魏': '#7899B4',
        '吴': '#4A9E7A',
        '群雄': '#B46E6E'
    };

    const RELATION_COLOR = {
        '君臣': '#C5A26E',
        '结义': '#E87C4E',
        '盟友': '#4A9E7A',
        '宿敌': '#CC4444',
        '师徒': '#9B78C8',
        '亲缘': '#C879A8',
        '关联': '#666'
    };

    // 把自由文本关系标签归类到可筛选的语义类别（数据里是"桃园结义/义兄/主公/对手…"等细粒度）
    const REL_CATEGORY_COLOR = {
        '结义': '#E87C4E', '君臣': '#C5A26E', '盟友': '#4A9E7A', '宿敌': '#CC4444', '亲缘': '#C879A8'
    };
    function relCategory(label) {
        label = label || '';
        if (/结义|义兄|义弟/.test(label)) return '结义';
        if (/宿敌|仇|政敌|杀|敌|对手/.test(label)) return '宿敌';
        if (/盟|挚友|旧友|联姻|友/.test(label)) return '盟友';
        if (/君臣|主公|相父|谋主|谋臣|主帅|都督|恩主|知遇|忠臣|爱将|旧主|上司|后主|降|衣钵|传人|师|臣|谋|将|帅/.test(label)) return '君臣';
        if (/父|子|弟|兄|夫|舅|叔|甥|侄|妻|女/.test(label)) return '亲缘';
        return '其他';
    }

    function svgEl(tag, attrs = {}) {
        const el = document.createElementNS(NS, tag);
        Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
        return el;
    }

    function buildForceGraph(container, graphData, options = {}) {
        // 清空容器
        container.innerHTML = '';

        const W = container.clientWidth || 1000;
        const isNarrow = W < 680;
        // 移动端：更高的纵向画布，容纳同样多节点
        const H = isNarrow
            ? Math.round(Math.min(Math.max(window.innerHeight * 0.60, 440), 560))
            : (options.height || 420);

        // 初始位置（基于派系锚点）
        const ANCHORS = {
            '蜀': { x: W * 0.22, y: H * 0.42 },
            '魏': { x: W * 0.76, y: H * 0.30 },
            '吴': { x: W * 0.65, y: H * 0.72 },
            '群雄': { x: W * 0.20, y: H * 0.75 }
        };
        const factionCount = {};
        graphData.nodes.forEach(n => { factionCount[n.faction] = (factionCount[n.faction] || 0) + 1; });
        const factionIdx = {};
        const nodes = graphData.nodes.map(n => {
            const a = ANCHORS[n.faction] || { x: W / 2, y: H / 2 };
            factionIdx[n.faction] = (factionIdx[n.faction] || 0) + 1;
            const i = factionIdx[n.faction];
            const total = factionCount[n.faction];
            const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
            const r = Math.min(W, H) * 0.12;
            return {
                ...n,
                x: a.x + Math.cos(angle) * r * (0.6 + Math.random() * 0.4),
                y: a.y + Math.sin(angle) * r * (0.6 + Math.random() * 0.4)
            };
        });

        const sim = new ForceSimulation(nodes, graphData.edges);
        sim.width = W;
        sim.height = H;
        // 窄屏：收紧斥力与连边距离，让节点在小画布里聚而不挤
        if (isNarrow) {
            sim.repulsionStrength = -120;
            sim.linkDistance = 74;
        }

        // 创建 SVG
        const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', height: H, class: 'force-graph-svg',
            style: 'touch-action:none;user-select:none;-webkit-user-select:none' });

        // 派系区域背景
        const bgGroup = svgEl('g', { class: 'faction-regions' });
        Object.entries(ANCHORS).forEach(([faction, pos]) => {
            const col = FACTION_COLOR[faction] || '#666';
            const circle = svgEl('circle', {
                cx: pos.x, cy: pos.y, r: Math.min(W, H) * 0.15,
                fill: col, opacity: 0.04, class: 'faction-region'
            });
            bgGroup.appendChild(circle);
            const label = svgEl('text', {
                x: pos.x, y: pos.y - Math.min(W, H) * 0.13,
                fill: col, opacity: 0.35,
                'font-size': 11, 'text-anchor': 'middle',
                'font-family': 'Georgia, serif', 'letter-spacing': 3
            });
            label.textContent = faction;
            bgGroup.appendChild(label);
        });
        svg.appendChild(bgGroup);

        // 边容器
        const edgeGroup = svgEl('g', { class: 'edges' });
        svg.appendChild(edgeGroup);

        // 节点容器
        const nodeGroup = svgEl('g', { class: 'nodes' });
        svg.appendChild(nodeGroup);

        // Tooltip
        const tooltip = document.createElement('div');
        tooltip.className = 'force-graph-tooltip';
        tooltip.style.cssText = 'position:absolute;pointer-events:none;opacity:0;background:#111;border:1px solid #C5A26E44;color:#C9C3B4;font-size:11px;padding:8px 12px;border-radius:8px;max-width:180px;line-height:1.5;transition:opacity .15s;z-index:100';
        container.style.position = 'relative';
        container.appendChild(tooltip);

        const nodeMap = Object.fromEntries(sim.nodes.map(n => [n.id, n]));

        // 绘制边
        const edgeEls = {};
        graphData.edges.forEach(e => {
            const key = `${e.from}|${e.to}`;
            const cat = relCategory(e.label);
            const col = RELATION_COLOR[cat] || RELATION_COLOR['关联'];
            const line = svgEl('line', {
                stroke: col, 'stroke-width': 1, opacity: 0.35,
                'stroke-dasharray': cat === '宿敌' ? '4 3' : 'none',
                class: 'graph-edge'
            });
            line.dataset.from = e.from;
            line.dataset.to = e.to;
            line.dataset.label = e.label;
            edgeGroup.appendChild(line);
            edgeEls[key] = line;
        });

        // 绘制节点
        const nodeEls = {};
        const isDossier = id => !!(window.DEMO_DOSSIERS?.[id]);

        sim.nodes.forEach(n => {
            const col = FACTION_COLOR[n.faction] || '#999';
            const r = isDossier(n.id) ? 9 : 6;

            const g = svgEl('g', { class: 'graph-node', style: 'cursor:pointer' });
            g.dataset.id = n.id;

            const circle = svgEl('circle', {
                r, fill: '#0C0C0C', stroke: col, 'stroke-width': isDossier(n.id) ? 2 : 1.2,
                filter: isDossier(n.id) ? 'url(#glow)' : ''
            });

            // 触摸放大命中区域（透明，仅扩大可点范围）
            const hit = svgEl('circle', { r: isNarrow ? 18 : (r + 6), fill: 'transparent' });
            g.appendChild(hit);

            const label = svgEl('text', {
                'text-anchor': 'middle', dy: r + (isNarrow ? 13 : 11), fill: col,
                'font-size': isDossier(n.id) ? (isNarrow ? 11 : 10) : 8.5,
                'font-family': 'Noto Sans SC, system-ui, sans-serif',
                // 窄屏只显示主要人物标签，避免文字糊成一团
                opacity: isNarrow ? (isDossier(n.id) ? 0.92 : 0) : (isDossier(n.id) ? 0.9 : 0.6)
            });
            label.textContent = n.name;

            g.appendChild(circle);
            g.appendChild(label);
            nodeGroup.appendChild(g);
            nodeEls[n.id] = { g, circle, label, node: n, r };

            // 拖拽/点击由 SVG 级 Pointer 控制器统一处理（鼠标+触摸）

            // Hover（仅桌面会触发）
            g.addEventListener('mouseenter', e => {
                circle.setAttribute('r', r + 3);
                circle.setAttribute('stroke-width', isDossier(n.id) ? 3 : 2);
                // 高亮相邻边
                Object.values(edgeEls).forEach(line => {
                    const active = line.dataset.from === n.id || line.dataset.to === n.id;
                    line.setAttribute('opacity', active ? 0.85 : 0.1);
                    if (active) line.setAttribute('stroke-width', 2);
                });
                // Tooltip
                const dossier = window.DEMO_DOSSIERS?.[n.id];
                const nbrs = graphData.edges
                    .filter(e => e.from === n.id || e.to === n.id)
                    .map(e => {
                        const otherId = e.from === n.id ? e.to : e.from;
                        const other = window.DEMO_DOSSIERS?.[otherId];
                        return `<span style="color:${RELATION_COLOR[e.label]||'#aaa'}">${e.label}：</span>${other?.name || otherId}`;
                    }).slice(0, 4).join('<br>');
                tooltip.innerHTML = `<b style="color:#C5A26E">${n.name}</b><br>
                    <span style="color:#888;font-size:10px">${dossier?.faction || n.faction} · ${dossier?.title || ''}</span>
                    ${nbrs ? '<hr style="border:0;border-top:1px solid #333;margin:5px 0">' + nbrs : ''}`;
                const rect = svg.getBoundingClientRect();
                const contRect = container.getBoundingClientRect();
                const svgScale = rect.width / W;
                tooltip.style.left = (n.x * svgScale + rect.left - contRect.left + 15) + 'px';
                tooltip.style.top = (n.y * svgScale + rect.top - contRect.top - 10) + 'px';
                tooltip.style.opacity = '1';
            });

            g.addEventListener('mouseleave', () => {
                circle.setAttribute('r', r);
                circle.setAttribute('stroke-width', isDossier(n.id) ? 2 : 1.2);
                Object.values(edgeEls).forEach(line => {
                    line.setAttribute('opacity', 0.35);
                    line.setAttribute('stroke-width', 1);
                });
                tooltip.style.opacity = '0';
            });
        });

        // SVG defs（辉光滤镜）
        const defs = svgEl('defs');
        const filter = svgEl('filter', { id: 'glow', x: '-50%', y: '-50%', width: '200%', height: '200%' });
        const blur = svgEl('feGaussianBlur', { stdDeviation: 3, result: 'coloredBlur' });
        const merge = svgEl('feMerge');
        const m1 = svgEl('feMergeNode', { in: 'coloredBlur' });
        const m2 = svgEl('feMergeNode', { in: 'SourceGraphic' });
        merge.appendChild(m1); merge.appendChild(m2);
        filter.appendChild(blur); filter.appendChild(merge);
        defs.appendChild(filter);
        svg.insertBefore(defs, svg.firstChild);

        container.insertBefore(svg, tooltip);

        // ── 统一 Pointer 控制器（鼠标 + 触摸 + 双指缩放）─────────────
        let panX = 0, panY = 0, scale = 1;
        const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

        function applyTransform() {
            const t = `translate(${panX},${panY}) scale(${scale})`;
            edgeGroup.setAttribute('transform', t);
            nodeGroup.setAttribute('transform', t);
            bgGroup.setAttribute('transform', t);
        }

        // 屏幕坐标 → 图坐标（考虑 viewBox 缩放 + pan/scale）
        function toGraph(clientX, clientY) {
            const rect = svg.getBoundingClientRect();
            const vbX = (clientX - rect.left) * (W / rect.width);
            const vbY = (clientY - rect.top) * (H / rect.height);
            return { x: (vbX - panX) / scale, y: (vbY - panY) / scale };
        }

        const ptrs = new Map();          // pointerId -> {x,y}
        let mode = null;                 // 'node' | 'pan' | 'pinch'
        let dragNode = null, dragOff = { x: 0, y: 0 };
        let panStart = { x: 0, y: 0 };
        let pinchStartDist = 0, pinchStartScale = 1;
        let downInfo = null;             // 点击/拖拽判定
        const dist2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

        svg.addEventListener('pointerdown', e => {
            try { svg.setPointerCapture(e.pointerId); } catch (_) {}
            ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (ptrs.size === 2) {
                const p = [...ptrs.values()];
                mode = 'pinch';
                pinchStartDist = dist2(p[0], p[1]) || 1;
                pinchStartScale = scale;
                dragNode = null;
                return;
            }

            const nodeG = e.target.closest && e.target.closest('.graph-node');
            downInfo = { x: e.clientX, y: e.clientY, t: Date.now(), id: nodeG ? nodeG.dataset.id : null };

            if (nodeG) {
                mode = 'node';
                dragNode = nodeMap[nodeG.dataset.id];
                const gp = toGraph(e.clientX, e.clientY);
                dragOff = { x: gp.x - dragNode.x, y: gp.y - dragNode.y };
                dragNode.fx = dragNode.x; dragNode.fy = dragNode.y;
                sim.restart();
            } else {
                mode = 'pan';
                panStart = { x: e.clientX - panX, y: e.clientY - panY };
                svg.style.cursor = 'grabbing';
            }
        });

        svg.addEventListener('pointermove', e => {
            if (!ptrs.has(e.pointerId)) return;
            ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (mode === 'pinch' && ptrs.size >= 2) {
                const p = [...ptrs.values()];
                scale = clamp(pinchStartScale * (dist2(p[0], p[1]) / pinchStartDist), 0.4, 3.2);
                applyTransform();
            } else if (mode === 'node' && dragNode) {
                const gp = toGraph(e.clientX, e.clientY);
                dragNode.fx = clamp(gp.x - dragOff.x, 20, W - 20);
                dragNode.fy = clamp(gp.y - dragOff.y, 20, H - 20);
            } else if (mode === 'pan') {
                panX = e.clientX - panStart.x;
                panY = e.clientY - panStart.y;
                applyTransform();
            }
        });

        function endPointer(e) {
            ptrs.delete(e.pointerId);
            if (mode === 'node' && dragNode) {
                const moved = downInfo ? Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y) : 99;
                const id = dragNode.id;
                dragNode.fx = null; dragNode.fy = null;
                dragNode = null;
                if (moved < 6 && downInfo && Date.now() - downInfo.t < 600) onNodeTap(id);
            }
            svg.style.cursor = '';
            if (ptrs.size === 0) { mode = null; }
            else if (ptrs.size === 1) {
                const p = [...ptrs.values()][0];
                mode = 'pan'; panStart = { x: p.x - panX, y: p.y - panY };
            }
        }
        svg.addEventListener('pointerup', endPointer);
        svg.addEventListener('pointercancel', endPointer);

        // 桌面滚轮缩放
        svg.addEventListener('wheel', e => {
            e.preventDefault();
            scale = clamp(scale * (e.deltaY > 0 ? 0.9 : 1.1), 0.4, 3.2);
            applyTransform();
        }, { passive: false });

        function resetView() { panX = 0; panY = 0; scale = 1; applyTransform(); }

        // 点击节点：桌面直接开卷宗；窄屏先弹信息卡（无 hover，关系信息易丢失）
        function onNodeTap(id) {
            if (isNarrow) { showInfoCard(id); doFocus(id); }
            else if (isDossier(id)) window.openDossier?.(id);
            else window.showToast?.(`${nodeMap[id]?.name || id}：档案暂未收录`);
        }

        // 聚焦/复位（桌面 hover 与移动端点击共用）
        function doFocus(id) {
            const n = sim.nodes.find(x => x.id === id);
            if (!n) return;
            Object.entries(nodeEls).forEach(([nid, el]) => {
                const isNeighbor = graphData.edges.some(e =>
                    (e.from === id && e.to === nid) || (e.to === id && e.from === nid));
                const isSelf = nid === id;
                el.circle.setAttribute('opacity', isSelf ? 1 : isNeighbor ? 0.85 : 0.2);
                el.label.setAttribute('opacity', isSelf ? 1 : isNeighbor ? 0.75 : 0.08);
            });
            Object.values(edgeEls).forEach(line => {
                const active = line.dataset.from === id || line.dataset.to === id;
                line.setAttribute('opacity', active ? 0.9 : 0.05);
            });
        }
        function doReset() {
            Object.values(nodeEls).forEach(el => {
                el.circle.setAttribute('opacity', 1);
                const major = +el.label.getAttribute('font-size') > 9;
                el.label.setAttribute('opacity', isNarrow ? (major ? 0.92 : 0) : (major ? 0.9 : 0.6));
            });
            Object.values(edgeEls).forEach(line => line.setAttribute('opacity', 0.35));
        }

        // 移动端节点信息卡（替代 hover tooltip）
        let infoCard = null;
        function showInfoCard(id) {
            const n = nodeMap[id];
            if (!n) return;
            const d = window.DEMO_DOSSIERS?.[id];
            const rels = graphData.edges
                .filter(e => e.from === id || e.to === id)
                .map(e => {
                    const otherId = e.from === id ? e.to : e.from;
                    const other = window.DEMO_DOSSIERS?.[otherId];
                    const col = RELATION_COLOR[e.label] || '#aaa';
                    return `<span style="display:inline-block;margin:2px 6px 2px 0;padding:2px 9px;border-radius:99px;border:1px solid ${col}66;color:${col};font-size:11px">${e.label} · ${other?.name || otherId}</span>`;
                }).join('');
            if (!infoCard) {
                infoCard = document.createElement('div');
                infoCard.className = 'graph-info-card';
                infoCard.style.cssText = 'position:absolute;left:10px;right:10px;bottom:10px;z-index:30;'
                    + 'background:rgba(10,10,10,.96);border:1px solid rgba(197,162,110,.3);border-radius:16px;'
                    + 'padding:14px 16px;backdrop-filter:blur(8px);box-shadow:0 -8px 30px rgba(0,0,0,.5);'
                    + 'transform:translateY(8px);opacity:0;transition:transform .25s,opacity .25s';
                container.appendChild(infoCard);
            }
            const canOpen = isDossier(id);
            infoCard.innerHTML =
                '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">'
                + '<div><div style="color:#C5A26E;font-size:17px;font-weight:600;font-family:Georgia,serif">' + (n.name || '') + '</div>'
                + '<div style="color:rgba(255,255,255,.5);font-size:11px;letter-spacing:1px;margin-top:2px">'
                + (d?.faction || n.faction || '') + (d?.title ? ' · ' + d.title : '') + '</div></div>'
                + '<button data-card-close style="color:rgba(255,255,255,.5);font-size:22px;line-height:1;background:none;border:0;padding:2px 4px">×</button></div>'
                + (rels ? '<div style="margin-top:10px;line-height:1.9">' + rels + '</div>' : '')
                + '<div style="margin-top:12px;display:flex;gap:8px">'
                + (canOpen ? '<button data-card-open style="flex:1;background:#C5A26E;color:#000;border:0;border-radius:99px;padding:9px;font-size:12px;letter-spacing:1px;font-weight:600">打开完整卷宗 →</button>' : '')
                + '<button data-card-reset style="' + (canOpen ? '' : 'flex:1;') + 'background:transparent;color:rgba(255,255,255,.7);border:1px solid rgba(255,255,255,.2);border-radius:99px;padding:9px 14px;font-size:12px">复位</button>'
                + '</div>';
            // 强制重排后再切到可见态，避免后台标签页 rAF 被节流导致卡片不显
            infoCard.style.transform = 'translateY(8px)';
            infoCard.style.opacity = '0';
            void infoCard.offsetWidth;
            infoCard.style.transform = 'translateY(0)';
            infoCard.style.opacity = '1';
            infoCard.querySelector('[data-card-close]')?.addEventListener('click', hideInfoCard);
            infoCard.querySelector('[data-card-open]')?.addEventListener('click', () => { window.openDossier?.(id); hideInfoCard(); });
            infoCard.querySelector('[data-card-reset]')?.addEventListener('click', () => { doReset(); resetView(); hideInfoCard(); });
        }
        function hideInfoCard() {
            if (!infoCard) return;
            infoCard.style.transform = 'translateY(8px)';
            infoCard.style.opacity = '0';
        }

        // 更新位置
        sim.tickCb = () => {
            sim.nodes.forEach(n => {
                const el = nodeEls[n.id];
                if (!el) return;
                el.g.setAttribute('transform', `translate(${n.x},${n.y})`);
            });
            graphData.edges.forEach(e => {
                const key = `${e.from}|${e.to}`;
                const line = edgeEls[key];
                const a = nodeMap[e.from], b = nodeMap[e.to];
                if (!line || !a || !b) return;
                line.setAttribute('x1', a.x); line.setAttribute('y1', a.y);
                line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
            });
        };

        sim.start();

        // 返回 API 供外部调用
        return {
            focusNode(id) { doFocus(id); },
            resetFocus() { doReset(); hideInfoCard(); },
            resetView() { doReset(); resetView(); hideInfoCard(); },
            isNarrow,
            filterRelation(label) {
                const showAll = label === 'all';
                const activeIds = new Set();
                graphData.edges.forEach(e => {
                    const line = edgeEls[`${e.from}|${e.to}`];
                    if (!line) return;
                    const match = showAll || relCategory(e.label) === label;
                    line.setAttribute('opacity', showAll ? 0.35 : (match ? 0.95 : 0.04));
                    line.setAttribute('stroke-width', !showAll && match ? 2.2 : 1);
                    if (match && !showAll) { activeIds.add(e.from); activeIds.add(e.to); }
                });
                Object.entries(nodeEls).forEach(([nid, el]) => {
                    const on = showAll || activeIds.has(nid);
                    el.g.style.opacity = on ? 1 : 0.12;
                    // 高亮命中节点的标签（让"谁与谁结义/宿敌"一眼可读）
                    if (!showAll) el.label.setAttribute('opacity', on ? 0.95 : 0.05);
                    else el.label.setAttribute('opacity', +el.label.getAttribute('font-size') > 9
                        ? (isNarrow ? 0.92 : 0.9) : (isNarrow ? 0 : 0.6));
                });
                hideInfoCard();
            },
            relCategory: relCategory,
            // 卷宗联动：聚焦某人 + 只看其某类关系（结义/宿敌…）
            focusRelation(id, category) {
                const all = !category || category === 'all';
                const activeIds = new Set([id]);
                graphData.edges.forEach(e => {
                    const line = edgeEls[`${e.from}|${e.to}`];
                    if (!line) return;
                    const touches = e.from === id || e.to === id;
                    const match = touches && (all || relCategory(e.label) === category);
                    line.setAttribute('opacity', match ? 0.95 : 0.04);
                    line.setAttribute('stroke-width', match ? 2.4 : 1);
                    if (match) { activeIds.add(e.from); activeIds.add(e.to); }
                });
                Object.entries(nodeEls).forEach(([nid, el]) => {
                    const on = activeIds.has(nid);
                    el.g.style.opacity = on ? 1 : 0.1;
                    el.label.setAttribute('opacity', on ? 0.95 : 0.05);
                    el.circle.setAttribute('r', nid === id ? el.r + 3 : el.r);
                    el.circle.setAttribute('stroke-width', nid === id ? 3 : (isDossier(nid) ? 2 : 1.2));
                });
            },
            filterFaction(faction) {
                sim.nodes.forEach(n => {
                    const el = nodeEls[n.id];
                    if (!el) return;
                    const show = faction === 'all' || n.faction === faction;
                    el.g.style.opacity = show ? 1 : 0.1;
                });
                graphData.edges.forEach(e => {
                    const key = `${e.from}|${e.to}`;
                    const line = edgeEls[key];
                    if (!line) return;
                    const na = sim.nodes.find(n => n.id === e.from);
                    const nb = sim.nodes.find(n => n.id === e.to);
                    const show = faction === 'all' || (na?.faction === faction && nb?.faction === faction);
                    line.setAttribute('opacity', show ? 0.35 : 0.05);
                });
            },
            destroy() { sim.stop(); container.innerHTML = ''; }
        };
    }

    // ── 关系类型筛选行（注入，不改 HTML）──────────────────────────
    function injectRelationFilter(wrap, svgWrap) {
        if (document.getElementById('graph-relation-filter')) return;
        // 注入一次性样式
        if (!document.getElementById('graph-relation-style')) {
            const st = document.createElement('style');
            st.id = 'graph-relation-style';
            st.textContent =
                '#graph-relation-filter{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:0 0 12px;}'
                + '#graph-relation-filter .grf-label{font-size:11px;letter-spacing:2px;color:rgba(255,255,255,.4);margin-right:2px;}'
                + '.grf-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:99px;'
                + 'border:1px solid rgba(255,255,255,.16);background:transparent;color:#C9C3B4;font-size:12px;cursor:pointer;'
                + 'transition:.18s;font-family:inherit;}'
                + '.grf-btn:hover{border-color:rgba(197,162,110,.5);}'
                + '.grf-btn .grf-dot{width:8px;height:8px;border-radius:50%;}'
                + '.grf-btn.rel-active{background:var(--rc,#C5A26E);color:#0a0a0a;border-color:var(--rc,#C5A26E);font-weight:600;}'
                + '.grf-btn.rel-active .grf-dot{background:#0a0a0a !important;}';
            document.head.appendChild(st);
        }
        const TYPES = [
            { key: 'all', name: '全部关系', color: '#C5A26E' },
            { key: '结义', name: '结义', color: REL_CATEGORY_COLOR['结义'] },
            { key: '君臣', name: '君臣', color: REL_CATEGORY_COLOR['君臣'] },
            { key: '亲缘', name: '亲缘', color: REL_CATEGORY_COLOR['亲缘'] },
            { key: '盟友', name: '盟友', color: REL_CATEGORY_COLOR['盟友'] },
            { key: '宿敌', name: '宿敌', color: REL_CATEGORY_COLOR['宿敌'] }
        ];
        const row = document.createElement('div');
        row.id = 'graph-relation-filter';
        row.innerHTML = '<span class="grf-label">关系</span>' + TYPES.map(t =>
            `<button type="button" class="grf-btn${t.key === 'all' ? ' rel-active' : ''}" data-graph-relation="${t.key}" style="--rc:${t.color}">`
            + (t.key === 'all' ? '' : `<span class="grf-dot" style="background:${t.color}"></span>`)
            + t.name + '</button>').join('');
        // 插到图容器正上方
        const parent = svgWrap.parentElement || wrap;
        parent.insertBefore(row, svgWrap);
    }

    // ── 挂载到全局，替换旧 Canvas 图 ──────────────────────────────
    window.initForceGraph = function () {
        const wrap = document.querySelector('.relation-graph-wrap');
        if (!wrap) return;

        // 移除旧 Canvas
        const oldCanvas = document.getElementById('relation-graph');
        if (oldCanvas) oldCanvas.style.display = 'none';

        // 创建 SVG 容器
        let svgWrap = document.getElementById('force-graph-wrap');
        if (!svgWrap) {
            svgWrap = document.createElement('div');
            svgWrap.id = 'force-graph-wrap';
            svgWrap.style.cssText = 'width:100%;border-radius:16px;overflow:hidden;position:relative';
            wrap.insertBefore(svgWrap, wrap.firstChild);
        }

        const graph = window.RELATION_GRAPH;
        if (!graph) { setTimeout(window.initForceGraph, 500); return; }

        let api = null;
        let lastW = 0;

        function addControls() {
            // 重置视图按钮（桌面+移动通用）
            const reset = document.createElement('button');
            reset.type = 'button';
            reset.textContent = '⟲ 重置视图';
            reset.style.cssText = 'position:absolute;top:10px;left:10px;z-index:20;background:rgba(10,10,10,.7);'
                + 'border:1px solid rgba(197,162,110,.3);color:#C5A26E;font-size:11px;letter-spacing:1px;'
                + 'padding:6px 12px;border-radius:99px;cursor:pointer;backdrop-filter:blur(6px)';
            reset.addEventListener('click', () => api && api.resetView());
            svgWrap.appendChild(reset);

            // 触摸提示（窄屏，几秒后淡出）
            if (api && api.isNarrow) {
                const hint = document.createElement('div');
                hint.textContent = '单指拖动平移 · 双指缩放 · 点击节点看关系';
                hint.style.cssText = 'position:absolute;bottom:10px;left:50%;transform:translateX(-50%);z-index:20;'
                    + 'background:rgba(10,10,10,.78);color:rgba(255,255,255,.7);font-size:10.5px;letter-spacing:.5px;'
                    + 'padding:7px 14px;border-radius:99px;border:1px solid rgba(255,255,255,.1);white-space:nowrap;'
                    + 'transition:opacity .6s';
                svgWrap.appendChild(hint);
                setTimeout(() => { hint.style.opacity = '0'; }, 4200);
                setTimeout(() => { hint.remove(); }, 5000);
            }
        }

        function buildOnce() {
            if (api && api.destroy) api.destroy();      // 停旧 sim 的 rAF，清空容器
            api = buildForceGraph(svgWrap, graph, { height: 420 });
            addControls();
            window._forceGraphApi = api;
            lastW = svgWrap.clientWidth || 0;
        }

        buildOnce();

        // 关系类型筛选行（JS 注入，不改 HTML）
        injectRelationFilter(wrap, svgWrap);

        function clearRelationActive() {
            document.querySelectorAll('[data-graph-relation]').forEach(b => b.classList.remove('rel-active'));
            const allBtn = document.querySelector('[data-graph-relation="all"]');
            if (allBtn) allBtn.classList.add('rel-active');
        }

        // 派系筛选器绑定（一次性，引用最新 api）
        document.querySelectorAll('[data-graph-faction]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('[data-graph-faction]').forEach(b =>
                    b.classList.remove('active', 'bg-[#C5A26E]', 'text-black'));
                btn.classList.add('active');
                clearRelationActive();                 // 与关系筛选互斥，避免叠加困惑
                api && api.filterFaction(btn.dataset.graphFaction);
            });
        });

        // 关系类型筛选绑定
        document.querySelectorAll('[data-graph-relation]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('[data-graph-relation]').forEach(b => b.classList.remove('rel-active'));
                btn.classList.add('rel-active');
                // 复位派系筛选，避免两种筛选叠加
                document.querySelectorAll('[data-graph-faction]').forEach((b, i) => {
                    b.classList.toggle('active', i === 0);
                    if (i !== 0) b.classList.remove('bg-[#C5A26E]', 'text-black');
                });
                api && api.filterRelation(btn.dataset.graphRelation);
            });
        });

        // 聚焦按钮
        document.querySelectorAll('[data-graph-focus]').forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.dataset.graphFocus === 'all') api && api.resetFocus();
            });
        });

        // 兼容旧 focusGraphOnCharacter
        window.focusGraphOnCharacter = function (id) {
            api && api.focusNode(id);
            window.showToast?.(`关系图已聚焦：${window.DEMO_DOSSIERS?.[id]?.name || id}`);
        };

        // 视口变化 / 横竖屏切换：尺寸与物理参数依赖宽度，跨越断点或显著变化时重建
        let rt;
        function onResize() {
            clearTimeout(rt);
            rt = setTimeout(() => {
                const w = svgWrap.clientWidth || 0;
                const crossed = (w < 680) !== (lastW < 680);
                if (crossed || Math.abs(w - lastW) > 60) buildOnce();
            }, 350);
        }
        window.addEventListener('resize', onResize);
        window.addEventListener('orientationchange', onResize);
    };

    // 等待数据层加载完毕再初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(window.initForceGraph, 300));
    } else {
        setTimeout(window.initForceGraph, 300);
    }
})();

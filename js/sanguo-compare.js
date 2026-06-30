// 三国演义：命运档案馆 — 人物对比器
// 四维雷达图（智/武/义/权/谋）+ 并排对比面板，支持从人物卡片或卷宗触发

(function () {
    'use strict';

    // ── 雷达图绘制 ─────────────────────────────────────────────────
    const STAT_KEYS = ['智', '武', '义', '权', '谋'];
    const STAT_COLORS = {
        left: '#C5A26E',
        right: '#4A9E7A'
    };

    function drawRadar(canvas, statsA, statsB, nameA, nameB) {
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        const cx = W / 2, cy = H / 2;
        const R = Math.min(W, H) / 2 - 32;
        const N = STAT_KEYS.length;
        ctx.clearRect(0, 0, W, H);

        // 背景网格
        for (let level = 1; level <= 5; level++) {
            const r = R * level / 5;
            ctx.beginPath();
            for (let i = 0; i < N; i++) {
                const angle = (i / N) * Math.PI * 2 - Math.PI / 2;
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.strokeStyle = level === 5 ? 'rgba(197,162,110,0.3)' : 'rgba(255,255,255,0.08)';
            ctx.lineWidth = level === 5 ? 1.5 : 1;
            ctx.stroke();
        }

        // 轴线 + 标签
        for (let i = 0; i < N; i++) {
            const angle = (i / N) * Math.PI * 2 - Math.PI / 2;
            const x = cx + Math.cos(angle) * R;
            const y = cy + Math.sin(angle) * R;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(x, y);
            ctx.strokeStyle = 'rgba(255,255,255,0.12)';
            ctx.lineWidth = 1;
            ctx.stroke();
            // 标签
            ctx.fillStyle = '#C5A26E';
            ctx.font = 'bold 13px "Noto Sans SC", system-ui';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const lx = cx + Math.cos(angle) * (R + 20);
            const ly = cy + Math.sin(angle) * (R + 20);
            ctx.fillText(STAT_KEYS[i], lx, ly);
        }

        function drawStat(stats, color, alpha) {
            ctx.beginPath();
            for (let i = 0; i < N; i++) {
                const angle = (i / N) * Math.PI * 2 - Math.PI / 2;
                const val = (stats[STAT_KEYS[i]] || 0) / 100;
                const x = cx + Math.cos(angle) * R * val;
                const y = cy + Math.sin(angle) * R * val;
                if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fillStyle = color.replace(')', `,${alpha})`).replace('rgb', 'rgba');
            ctx.fill();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.stroke();
            // 顶点圆点
            for (let i = 0; i < N; i++) {
                const angle = (i / N) * Math.PI * 2 - Math.PI / 2;
                const val = (stats[STAT_KEYS[i]] || 0) / 100;
                const x = cx + Math.cos(angle) * R * val;
                const y = cy + Math.sin(angle) * R * val;
                ctx.beginPath();
                ctx.arc(x, y, 3.5, 0, Math.PI * 2);
                ctx.fillStyle = color;
                ctx.fill();
            }
        }

        // 解析颜色
        function hexToRgb(hex) {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return `rgb(${r},${g},${b})`;
        }

        if (statsA) drawStat(statsA, hexToRgb(STAT_COLORS.left), 0.18);
        if (statsB) drawStat(statsB, hexToRgb(STAT_COLORS.right), 0.15);

        // 图例
        if (nameA) {
            ctx.fillStyle = STAT_COLORS.left;
            ctx.font = '11px "Noto Sans SC", system-ui';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.beginPath();
            ctx.arc(10, H - 20, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillText(nameA, 20, H - 20);
        }
        if (nameB) {
            ctx.fillStyle = STAT_COLORS.right;
            ctx.beginPath();
            ctx.arc(cx + 10, H - 20, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.textAlign = 'left';
            ctx.fillText(nameB, cx + 20, H - 20);
        }
    }

    // ── 对比面板HTML ───────────────────────────────────────────────
    function buildComparePanel(idA, idB) {
        const dossiers = window.DEMO_DOSSIERS || {};
        const arcs = window.CHARACTER_ARCS || {};
        const ext = window.DOSSIER_EXTENDED || {};

        const dA = dossiers[idA], dB = idB ? dossiers[idB] : null;
        if (!dA) return '';

        const getStats = id => ext[id]?.stats || dossiers[id]?.stats || null;
        const statsA = getStats(idA);
        const statsB = idB ? getStats(idB) : null;

        const FACTION_COLOR = { '蜀': '#C5A26E', '魏': '#7899B4', '吴': '#4A9E7A', '群雄': '#B46E6E' };
        const col = f => FACTION_COLOR[f] || '#C5A26E';

        function statBar(val, color) {
            return `<div style="height:4px;background:#1a1a1a;border-radius:2px;overflow:hidden;margin-top:3px">
                <div style="height:100%;width:${val}%;background:${color};border-radius:2px;transition:width .8s ease"></div>
            </div>`;
        }

        function charCol(id, d, side) {
            if (!d) return `
                <div class="compare-empty-col flex flex-col items-center justify-center min-h-[200px] border-2 border-dashed border-white/10 rounded-2xl cursor-pointer hover:border-[#C5A26E]/40 transition"
                     onclick="window.compareSelectOther()">
                    <div class="text-4xl text-white/20 mb-3">＋</div>
                    <div class="text-sm text-white/40">点击选择对比人物</div>
                </div>`;

            const stats = getStats(id);
            const arcItems = (arcs[id]?.arc || d.arc || []).slice(0, 5);
            const color = col(d.faction);
            const nolanQ = ext[id]?.nolanPerspective;

            return `
                <div class="compare-char-col" data-char-id="${id}">
                    <div class="flex items-center gap-3 mb-4">
                        <div class="w-14 h-14 rounded-xl overflow-hidden border-2 flex-shrink-0" style="border-color:${color}">
                            <img src="assets/characters/${id}-main.jpg" alt="${d.name}"
                                 class="w-full h-full object-cover"
                                 onerror="this.style.display='none'">
                        </div>
                        <div>
                            <div class="text-xl font-bold heading-serif" style="color:${color}">${d.name}</div>
                            <div class="text-xs text-white/50">${d.style} · ${d.faction} · ${d.years}</div>
                            <div class="text-xs text-white/40 mt-0.5">${d.title}</div>
                        </div>
                    </div>
                    <div class="text-sm text-white/70 italic mb-4 px-3 py-2 border-l-2 rounded-r" style="border-color:${color}">
                        「${d.quote}」
                    </div>
                    ${stats ? `
                    <div class="space-y-2 mb-5">
                        ${STAT_KEYS.map(k => `
                            <div class="flex items-center gap-2">
                                <span class="text-xs w-6 text-white/60">${k}</span>
                                ${statBar(stats[k] || 0, color)}
                                <span class="text-xs w-8 text-right" style="color:${color}">${stats[k] || '—'}</span>
                            </div>`).join('')}
                    </div>` : ''}
                    ${arcItems.length ? `
                    <div class="text-xs text-white/40 tracking-widest mb-2">命运弧线</div>
                    <div class="space-y-1">
                        ${arcItems.map(a => `
                            <div class="flex gap-2 text-xs">
                                <span class="shrink-0 w-12" style="color:${color};opacity:.7">${a.year}</span>
                                <span class="text-white/65">${a.event}</span>
                            </div>`).join('')}
                    </div>` : ''}
                    ${nolanQ ? `
                    <div class="mt-4 p-3 rounded-xl bg-white/4 border border-white/8">
                        <div class="text-[10px] tracking-widest text-[#C5A26E]/60 mb-1">诺兰视角</div>
                        <div class="text-xs text-white/55 leading-relaxed">${nolanQ}</div>
                    </div>` : ''}
                </div>`;
        }

        return `
            <div id="compare-inner" class="compare-inner">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="heading-serif text-xl text-white">人物对比器</h3>
                    <button type="button" onclick="window.closeCompare()" class="text-2xl text-white/30 hover:text-white">×</button>
                </div>

                <!-- 雷达图 -->
                ${(statsA || statsB) ? `
                <div class="flex justify-center mb-6">
                    <canvas id="compare-radar" width="300" height="240" class="compare-radar"></canvas>
                </div>` : ''}

                <!-- 两列对比 -->
                <div class="grid grid-cols-2 gap-5 compare-cols">
                    ${charCol(idA, dA, 'left')}
                    ${charCol(idB, dB, 'right')}
                </div>

                <!-- 人物选择器（对比另一人） -->
                <div id="compare-picker" class="hidden mt-6 pt-6 border-t border-white/10">
                    <div class="text-xs text-[#C5A26E] tracking-widest mb-3">选择对比人物</div>
                    <div class="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                        ${Object.entries(dossiers).filter(([id]) => id !== idA).map(([id, d]) => `
                            <button type="button"
                                onclick="window.compareSetRight('${id}')"
                                class="px-3 py-1.5 text-xs rounded-full border border-white/15 hover:border-[#C5A26E]/50 hover:text-[#C5A26E] transition text-white/60">
                                ${d.name}
                            </button>`).join('')}
                    </div>
                </div>

                <div class="mt-5 text-center">
                    <button type="button" onclick="window.closeCompare()"
                            class="px-6 py-2 text-xs rounded-full border border-white/20 hover:bg-white/5 transition text-white/60">
                        关闭对比
                    </button>
                </div>
            </div>`;
    }

    // ── Modal 生命周期 ─────────────────────────────────────────────
    let currentCompareA = null;
    let currentCompareB = null;

    function openCompare(idA, idB) {
        currentCompareA = idA;
        currentCompareB = idB || null;

        let modal = document.getElementById('compare-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'compare-modal';
            modal.style.cssText = [
                'position:fixed', 'inset:0', 'z-index:80',
                'background:rgba(0,0,0,.85)',
                'display:flex', 'align-items:center', 'justify-content:center',
                'padding:16px', 'overflow-y:auto'
            ].join(';');
            modal.addEventListener('click', e => { if (e.target === modal) closeCompare(); });
            document.body.appendChild(modal);
        }

        const panel = document.createElement('div');
        panel.className = 'compare-panel w-full max-w-3xl bg-[#0C0C0C] rounded-3xl border border-[#C5A26E]/20 p-6 md:p-8 overflow-y-auto max-h-[90vh]';
        panel.innerHTML = buildComparePanel(idA, idB);
        modal.innerHTML = '';
        modal.appendChild(panel);
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        // 绘制雷达图
        const canvas = panel.querySelector('#compare-radar');
        if (canvas) {
            const ext = window.DOSSIER_EXTENDED || {};
            const dossiers = window.DEMO_DOSSIERS || {};
            const getStats = id => ext[id]?.stats || dossiers[id]?.stats || null;
            requestAnimationFrame(() => {
                drawRadar(canvas,
                    getStats(idA), idB ? getStats(idB) : null,
                    dossiers[idA]?.name, idB ? dossiers[idB]?.name : null
                );
            });
        }
    }

    function closeCompare() {
        const modal = document.getElementById('compare-modal');
        if (modal) { modal.style.display = 'none'; document.body.style.overflow = ''; }
    }

    function compareSelectOther() {
        const picker = document.getElementById('compare-picker');
        if (picker) picker.classList.toggle('hidden');
    }

    function compareSetRight(id) {
        openCompare(currentCompareA, id);
    }

    // ── 注入「对比」按钮到卷宗 modal ─────────────────────────────
    function injectCompareButton(id) {
        const content = document.getElementById('dossier-content');
        if (!content) return;
        const footer = content.querySelector('.dossier-body > div:last-child');
        if (!footer) return;

        // 防止重复注入
        if (footer.querySelector('.compare-btn')) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'compare-btn px-4 py-1.5 text-xs rounded-full border border-[#4A9E7A]/50 text-[#4A9E7A] hover:bg-[#4A9E7A]/10 transition';
        btn.textContent = '与他人对比 ⚖';
        btn.addEventListener('click', () => openCompare(id));
        footer.appendChild(btn);
    }

    // 全局 API
    window.openCompare = openCompare;
    window.closeCompare = closeCompare;
    window.compareSelectOther = compareSelectOther;
    window.compareSetRight = compareSetRight;
    window.injectCompareButton = injectCompareButton;

    // 监听 dossier 打开事件，注入按钮
    const origOpen = window.openDossier;
    if (typeof origOpen === 'function') {
        window.openDossier = function (id, ...args) {
            origOpen(id, ...args);
            setTimeout(() => injectCompareButton(id), 100);
        };
    } else {
        document.addEventListener('dossier-opened', e => {
            if (e.detail?.id) injectCompareButton(e.detail.id);
        });
    }
})();

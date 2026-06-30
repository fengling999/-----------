// 三国演义 · 诗歌区（100首）· 墨卷诗境 UI
(function () {
    'use strict';

    const POEMS = window.SANGUO_POEMS || [];
    const FACTION_COLOR = {
        '蜀': '#C5A26E', '魏': '#8C5A3A', '吴': '#2A5F4E',
        '群雄': '#B46E6E', '咏史': '#7E8AA2',
    };
    const FACTION_LABEL = { '蜀': '蜀汉', '魏': '曹魏', '吴': '孙吴', '群雄': '群雄', '咏史': '咏史' };
    const ERA_ORDER = ['汉末', '魏晋', '唐', '宋', '明', '清'];
    const TYPE_ORDER = ['全部', '古诗', '乐府', '律诗', '绝句', '词', '演义韵文'];

    const FEATURED = [
        '临江仙', '蜀相', '七步诗', '赤壁', '念奴娇·赤壁怀古',
        '龟虽寿', '八阵图', '出师表', '浪淘沙·北固亭', '临江仙',
    ];

    let filterFaction = 'all';
    let filterEra = 'all';
    let filterType = 'all';
    let searchQuery = '';
    let viewMode = 'scrolls';
    let featIdx = 0;
    let featTimer = null;
    let featStart = 0;
    let featRaf = 0;
    let focusIdx = -1;
    let savedScrollY = 0;
    const FEAT_DUR = 9000;

    function mountFocusModal() {
        const modal = document.getElementById('poem-focus');
        if (modal && modal.parentElement !== document.body) {
            document.body.appendChild(modal);
        }
        return modal;
    }

    function scrollPoemsSectionCenter() {
        const section = document.getElementById('poems-section');
        if (!section) return;
        requestAnimationFrame(() => {
            section.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
    }

    function lockPageScroll() {
        savedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
        document.body.style.position = 'fixed';
        document.body.style.top = `-${savedScrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.style.width = '100%';
        document.body.style.overflow = 'hidden';
    }

    function unlockPageScroll() {
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.width = '';
        document.body.style.overflow = '';
        window.scrollTo(0, savedScrollY);
    }

    function esc(s) {
        return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    }

    function highlight(text, q) {
        if (!q) return esc(text);
        const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        return esc(text).replace(re, m => `<mark>${m}</mark>`);
    }

    function filtered() {
        const q = searchQuery.trim().toLowerCase();
        return POEMS.filter(p => {
            if (filterFaction !== 'all' && p.faction !== filterFaction) return false;
            if (filterEra !== 'all' && p.era !== filterEra) return false;
            if (filterType !== 'all' && p.type !== filterType) return false;
            if (!q) return true;
            const hay = [p.title, p.author, p.src, p.theme, p.note, p.type, p.era, ...(p.lines || [])].join(' ').toLowerCase();
            return hay.includes(q);
        });
    }

    function linesHtml(lines, q) {
        return (lines || []).map(l =>
            `<span class="poem-line">${highlight(l, q)}</span>`
        ).join('');
    }

    function updateStats(list) {
        const authors = new Set(list.map(p => p.author)).size;
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('poems-count', list.length);
        set('poems-authors', authors);
        set('poems-stat-total', POEMS.length);
        set('poems-stat-authors', new Set(POEMS.map(p => p.author)).size);
        set('poems-total', POEMS.length);
    }

    function scrollCard(p, idx) {
        const c = FACTION_COLOR[p.faction] || '#C5A26E';
        const preview = (p.lines || []).slice(0, 2).join(' ');
        return `<article class="poem-scroll-card" style="--c:${c}" data-idx="${idx}" tabindex="0" role="button">
            <div class="poem-scroll-rod" aria-hidden="true"></div>
            <div class="poem-scroll-body">
                <header class="poem-scroll-head">
                    <h4 class="poem-scroll-title">${highlight(p.title, searchQuery.trim())}</h4>
                    <span class="poem-scroll-type">${esc(p.type)}</span>
                </header>
                <div class="poem-scroll-preview">${highlight(preview, searchQuery.trim())}</div>
                <footer class="poem-scroll-foot">
                    <span class="poem-scroll-author">${esc(p.author)}</span>
                    <span class="poem-scroll-era">${esc(p.era)}</span>
                </footer>
            </div>
            <div class="poem-scroll-seal" style="--c:${c}">${esc(p.author[0] || '诗')}</div>
        </article>`;
    }

    function galleryCard(p, idx) {
        const c = FACTION_COLOR[p.faction] || '#C5A26E';
        const tall = (p.lines || []).length > 4 ? ' poem-gallery-card--tall' : '';
        return `<article class="poem-gallery-card${tall}" style="--c:${c}" data-idx="${idx}" tabindex="0" role="button">
            <div class="poem-gallery-lines">${linesHtml(p.lines, searchQuery.trim())}</div>
            <div class="poem-gallery-meta">
                <span class="poem-gallery-title">${highlight(p.title, searchQuery.trim())}</span>
                <span class="poem-gallery-author">${esc(p.author)} · ${esc(p.era)}</span>
            </div>
        </article>`;
    }

    function bindCards(root) {
        root.querySelectorAll('[data-idx]').forEach(el => {
            const open = () => openFocus(parseInt(el.dataset.idx, 10));
            el.addEventListener('click', open);
            el.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
            });
        });
    }

    function render() {
        const grid = document.getElementById('poems-grid');
        if (!grid) return;
        const list = filtered();
        const idxMap = list.map(p => POEMS.indexOf(p));

        if (!list.length) {
            grid.className = 'poems-grid poems-empty-state';
            grid.innerHTML = '<div class="poems-empty">未找到匹配的诗歌，请调整筛选或关键词。</div>';
            updateStats(list);
            return;
        }

        if (viewMode === 'gallery') {
            grid.className = 'poems-grid poems-gallery';
            grid.innerHTML = list.map((p, i) => galleryCard(p, idxMap[i])).join('');
        } else {
            grid.className = 'poems-grid poems-scrolls';
            grid.innerHTML = list.map((p, i) => scrollCard(p, idxMap[i])).join('');
        }
        bindCards(grid);
        updateStats(list);
    }

    function currentFeatured() {
        const t = FEATURED[featIdx % FEATURED.length];
        return POEMS.find(p => p.title === t) || POEMS[0];
    }

    function renderFeatured() {
        const host = document.getElementById('poems-featured');
        if (!host) return;
        const p = currentFeatured();
        const c = FACTION_COLOR[p.faction] || '#C5A26E';
        host.style.setProperty('--feat-c', c);
        document.getElementById('poems-pavilion')?.style.setProperty('--feat-c', c);
        host.classList.remove('is-in');
        void host.offsetWidth;
        host.innerHTML = `
            <div class="poem-feat-ink" aria-hidden="true"></div>
            <div class="poem-feat-vertical">
                <div class="poem-feat-title-col">
                    <span class="poem-feat-title">${esc(p.title)}</span>
                    <span class="poem-feat-type">${esc(p.type)}</span>
                </div>
                <div class="poem-feat-lines">${linesHtml(p.lines, '')}</div>
            </div>
            <div class="poem-feat-meta">
                <span class="poem-feat-seal" style="--c:${c}">${esc(p.author[0])}</span>
                <div>
                    <div class="poem-feat-author">${esc(p.author)}</div>
                    <div class="poem-feat-src">${esc(p.era)} · ${esc(p.src)} · ${FACTION_LABEL[p.faction] || p.faction}</div>
                    ${p.note ? `<div class="poem-feat-note">${esc(p.note)}</div>` : ''}
                </div>
            </div>`;
        host.classList.add('is-in');
        renderFeatDots();
        featStart = performance.now();
    }

    function renderFeatDots() {
        const dots = document.getElementById('poems-feat-dots');
        if (!dots) return;
        dots.innerHTML = FEATURED.map((_, i) =>
            `<button type="button" class="poems-dot${i === featIdx % FEATURED.length ? ' is-live' : ''}" data-i="${i}"></button>`
        ).join('');
        dots.querySelectorAll('.poems-dot').forEach(btn => {
            btn.addEventListener('click', e => {
                e.stopPropagation();
                featIdx = parseInt(btn.dataset.i, 10);
                renderFeatured();
                resetFeatTimer();
            });
        });
    }

    function tickFeat(now) {
        const fill = document.getElementById('poems-feat-progress');
        const pct = Math.min(1, (now - featStart) / FEAT_DUR);
        if (fill) fill.style.width = (pct * 100).toFixed(1) + '%';
        if (pct >= 1) { nextFeat(true); return; }
        featRaf = requestAnimationFrame(tickFeat);
    }

    function resetFeatTimer() {
        cancelAnimationFrame(featRaf);
        clearInterval(featTimer);
        featRaf = requestAnimationFrame(tickFeat);
        featTimer = setInterval(() => nextFeat(true), FEAT_DUR);
    }

    function nextFeat(auto) {
        featIdx = (featIdx + 1) % FEATURED.length;
        renderFeatured();
        if (!auto) resetFeatTimer();
    }

    function prevFeat() {
        featIdx = (featIdx - 1 + FEATURED.length) % FEATURED.length;
        renderFeatured();
        resetFeatTimer();
    }

    function randomFeat() {
        let n;
        do { n = Math.floor(Math.random() * POEMS.length); } while (n === focusIdx && POEMS.length > 1);
        openFocus(n);
    }

    function copyPoem(p) {
        const text = (p.lines || []).join('\n') + '\n\n—— ' + p.author + '《' + p.title + '》';
        navigator.clipboard?.writeText(text).then(() => window.showToast?.('已复制全诗'));
    }

    function openFocus(idx) {
        const p = POEMS[idx];
        if (!p) return;
        focusIdx = idx;
        const modal = mountFocusModal();
        const c = FACTION_COLOR[p.faction] || '#C5A26E';
        modal?.style.setProperty('--focus-c', c);
        const panel = modal?.querySelector('.poem-focus-panel');
        const lines = document.getElementById('poem-focus-lines');
        const meta = document.getElementById('poem-focus-meta');
        const title = document.getElementById('poem-focus-title');
        if (title) title.textContent = p.title;
        if (lines) lines.innerHTML = (p.lines || []).map(l => `<p class="poem-focus-line">${esc(l)}</p>`).join('');
        if (meta) {
            meta.innerHTML = `<span class="poem-feat-seal" style="--c:${c}">${esc(p.author[0])}</span>
                <span>${esc(p.author)}</span>
                <span class="poem-focus-tag">${esc(p.type)}</span>
                <span class="poem-focus-tag">${esc(p.era)}</span>
                <span class="poem-focus-tag" style="color:${c}">${FACTION_LABEL[p.faction] || p.faction}</span>
                <span>${esc(p.src)}</span>
                ${p.note ? `<p class="poem-focus-note">${esc(p.note)}</p>` : ''}`;
        }
        if (panel) panel.scrollTop = 0;
        document.activeElement?.blur?.();
        modal?.classList.remove('hidden');
        modal.scrollTop = 0;
        lockPageScroll();
        requestAnimationFrame(() => modal?.focus({ preventScroll: true }));
    }

    function closeFocus() {
        document.getElementById('poem-focus')?.classList.add('hidden');
        unlockPageScroll();
        focusIdx = -1;
    }

    function buildFilters() {
        const factionBar = document.getElementById('poems-filter-faction');
        const eraBar = document.getElementById('poems-filter-era');
        const typeBar = document.getElementById('poems-filter-type');
        if (factionBar) {
            const fs = ['all', '蜀', '魏', '吴', '群雄', '咏史'];
            const fl = { all: '全部', ...FACTION_LABEL };
            factionBar.innerHTML = fs.map((f, i) =>
                `<button type="button" class="poem-filter-btn${i === 0 ? ' active' : ''}" data-kind="faction" data-v="${f}"
                    style="${f !== 'all' ? '--c:' + (FACTION_COLOR[f] || '#C5A26E') : ''}">${fl[f] || f}</button>`
            ).join('');
        }
        if (eraBar) {
            const es = ['all'].concat(ERA_ORDER);
            eraBar.innerHTML = es.map((e, i) =>
                `<button type="button" class="poem-filter-btn${i === 0 ? ' active' : ''}" data-kind="era" data-v="${e}">${e === 'all' ? '历代' : e}</button>`
            ).join('');
        }
        if (typeBar) {
            typeBar.innerHTML = TYPE_ORDER.map((t, i) =>
                `<button type="button" class="poem-filter-btn${i === 0 ? ' active' : ''}" data-kind="type" data-v="${t}">${t}</button>`
            ).join('');
        }
        document.querySelectorAll('.poem-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const kind = btn.dataset.kind;
                const v = btn.dataset.v;
                if (kind === 'faction') { filterFaction = v; document.querySelectorAll('[data-kind="faction"]').forEach(b => b.classList.toggle('active', b === btn)); }
                if (kind === 'era') { filterEra = v; document.querySelectorAll('[data-kind="era"]').forEach(b => b.classList.toggle('active', b === btn)); }
                if (kind === 'type') { filterType = v === '全部' ? 'all' : v; document.querySelectorAll('[data-kind="type"]').forEach(b => b.classList.toggle('active', b === btn)); }
                render();
            });
        });
    }

    function wireUI() {
        document.getElementById('poems-prev')?.addEventListener('click', e => { e.stopPropagation(); prevFeat(); });
        document.getElementById('poems-next')?.addEventListener('click', e => { e.stopPropagation(); nextFeat(false); });
        document.getElementById('poems-random')?.addEventListener('click', () => randomFeat());
        document.getElementById('poems-copy')?.addEventListener('click', e => {
            e.stopPropagation();
            copyPoem(currentFeatured());
        });
        document.getElementById('poems-featured')?.addEventListener('click', () => {
            const p = currentFeatured();
            openFocus(POEMS.indexOf(p));
        });
        document.getElementById('poems-search')?.addEventListener('input', e => {
            searchQuery = e.target.value;
            render();
        });
        document.querySelectorAll('.poems-view-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                viewMode = btn.dataset.view;
                document.querySelectorAll('.poems-view-btn').forEach(b => b.classList.toggle('active', b === btn));
                render();
            });
        });
        document.getElementById('poem-focus-close')?.addEventListener('click', closeFocus);
        document.getElementById('poem-focus-copy')?.addEventListener('click', () => {
            if (focusIdx >= 0) copyPoem(POEMS[focusIdx]);
        });
        document.getElementById('poem-focus')?.addEventListener('click', e => {
            if (e.target.classList.contains('poem-focus-scrim')) closeFocus();
        });
        document.addEventListener('keydown', e => {
            if (!document.getElementById('poem-focus')?.classList.contains('hidden') && e.key === 'Escape') closeFocus();
        });
    }

    function init() {
        if (!document.getElementById('poems-grid') || !POEMS.length) return;
        mountFocusModal();
        buildFilters();
        wireUI();
        const poemsFold = document.getElementById('poems-section');
        poemsFold?.addEventListener('toggle', () => {
            if (poemsFold.open) scrollPoemsSectionCenter();
        });
        render();
        renderFeatured();
        resetFeatTimer();
    }

    window.SANGUO_POEMS_UI = { open: openFocus, close: closeFocus };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
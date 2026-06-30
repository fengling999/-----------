// 三层权威史料 RAG · 正史/演义对照 · 溯源标注
(function () {
    'use strict';

    let index = null;
    let sources = {};

    async function loadIndex() {
        if (index) return index;
        try {
            const res = await fetch('data/rag-index.json');
            const data = await res.json();
            index = data.entries || [];
            sources = data.sources || {};
            return index;
        } catch {
            index = [];
            return index;
        }
    }

    function tokenize(q) {
        return (q || '').toLowerCase().split(/[\s,，、。；;]+/).filter(Boolean);
    }

    function scoreEntry(entry, tokens) {
        if (!tokens.length) return 0;
        const hay = [entry.topic, entry.keywords?.join(' '), entry.novel, entry.history, entry.citation].join(' ').toLowerCase();
        let s = 0;
        tokens.forEach(t => { if (hay.includes(t)) s += t.length > 1 ? 2 : 1; });
        entry.keywords?.forEach(kw => {
            if (tokens.some(t => kw.includes(t) || t.includes(kw))) s += 3;
        });
        return s;
    }

    async function search(query, limit = 5) {
        const entries = await loadIndex();
        const tokens = tokenize(query);
        if (!tokens.length) return [];
        return entries
            .map(e => ({ entry: e, score: scoreEntry(e, tokens) }))
            .filter(x => x.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, limit)
            .map(x => x.entry);
    }

    function sourceBadges(entry) {
        return (entry.sources || []).map(id => {
            const s = sources[id] || {};
            const cls = s.tag === 'novel' ? 'src-novel' : s.tag === 'academic' ? 'src-academic' : 'src-history';
            return `<span class="rag-badge ${cls}">${s.label || id}</span>`;
        }).join('');
    }

    function renderEntry(entry) {
        return `<article class="rag-entry" data-rag-id="${entry.id}">
            <div class="rag-topic">${entry.topic}</div>
            <div class="rag-compare">
                <div class="rag-col-novel"><span class="rag-col-label">演义</span>${entry.novel}</div>
                <div class="rag-col-history"><span class="rag-col-label">正史</span>${entry.history}</div>
            </div>
            <div class="rag-meta">${sourceBadges(entry)}
                <span class="rag-badge conf-high">置信度 · ${entry.confidence === 'high' ? '高' : entry.confidence || '中'}</span>
            </div>
            ${entry.citation ? `<div class="rag-citation">📎 ${entry.citation}</div>` : ''}
        </article>`;
    }

    function renderPanel(entries, queryLabel) {
        if (!entries.length) {
            return `<div class="rag-panel"><div class="rag-panel-title">史料 RAG · 未命中</div>
                <p style="font-size:12px;color:rgba(255,255,255,.4);margin:8px 0 0">尝试关键词：赤壁、关羽、诸葛亮、官渡</p></div>`;
        }
        return `<div class="rag-panel" role="complementary" aria-label="正史与演义对照">
            <div class="rag-panel-head">
                <span class="rag-panel-title">史料 RAG · ${queryLabel || '检索结果'}</span>
                <button type="button" class="rag-query-btn" data-rag-expand>展开检索</button>
            </div>
            ${entries.map(renderEntry).join('')}
        </div>`;
    }

    async function embedForCharacter(charId, dossier) {
        const d = dossier || window.DEMO_DOSSIERS?.[charId];
        if (!d) return '';
        const q = [d.name, d.style, ...(d.novelVsHistory || []).map(i => i.item)].join(' ');
        const hits = await search(q, 3);
        const fromDossier = (d.novelVsHistory || []).slice(0, 2).map(item => ({
            id: 'dossier-' + item.item,
            topic: item.item,
            novel: item.novel,
            history: item.history,
            sources: ['romance', 'sanguozhi'],
            confidence: 'high',
            citation: `人物卷宗 · ${d.name}`
        }));
        const merged = [...fromDossier];
        hits.forEach(h => { if (!merged.some(m => m.topic === h.topic)) merged.push(h); });
        return renderPanel(merged.slice(0, 4), d.name);
    }

    async function embedForBattle(battle) {
        if (!battle) return '';
        const hits = await search([battle.name, battle.place, battle.tag, battle.summary].join(' '), 3);
        return renderPanel(hits, battle.name);
    }

    function buildRagContext(query) {
        return search(query, 4).then(entries => {
            if (!entries.length) return '';
            return entries.map(e =>
                `[${e.topic}] 演义：${e.novel} | 正史：${e.history} | 出处：${e.citation || '见 RAG 索引'}`
            ).join('\n');
        });
    }

    async function mountDossierRag(charId) {
        const body = document.querySelector('#dossier-content .dossier-body');
        if (!body || body.querySelector('.rag-panel')) return;
        const html = await embedForCharacter(charId);
        const wrap = document.createElement('div');
        wrap.className = 'rag-embed';
        wrap.innerHTML = html;
        body.appendChild(wrap);
    }

    window.SANGUO_RAG = {
        loadIndex, search, renderPanel, embedForCharacter, embedForBattle,
        buildRagContext, mountDossierRag
    };

    document.addEventListener('click', e => {
        const btn = e.target.closest('[data-rag-expand]');
        if (!btn) return;
        const q = prompt('检索史料（人物/战役/事件）：', '');
        if (!q) return;
        search(q, 5).then(entries => {
            const panel = btn.closest('.rag-panel');
            if (panel) panel.outerHTML = renderPanel(entries, q);
        });
    });
})();
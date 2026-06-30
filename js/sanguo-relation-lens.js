/* ============================================================
   三国演义：命运档案馆 — 关系透镜（卷宗 ↔ 英雄星图联动）
   在人物卷宗里点「宿敌 ·2 / 结义 ·3」→ 关闭卷宗、滚到星图、
   聚焦此人并只高亮该类关系。把"读档案"与"看全局"打通。
   纯原生 · 自包含 · 增强 openDossier，不改 app.js 模板。
   ============================================================ */
(function () {
    'use strict';

    var CATS = [
        { key: '结义', color: '#E87C4E' },
        { key: '君臣', color: '#C5A26E' },
        { key: '亲缘', color: '#C879A8' },
        { key: '盟友', color: '#4A9E7A' },
        { key: '宿敌', color: '#CC4444' }
    ];

    // 关系归类（优先用星图暴露的同一套逻辑，保证一致）
    function relCat(label) {
        var api = window._forceGraphApi;
        if (api && api.relCategory) return api.relCategory(label);
        label = label || '';
        if (/结义|义兄|义弟/.test(label)) return '结义';
        if (/宿敌|仇|政敌|杀|敌|对手/.test(label)) return '宿敌';
        if (/盟|挚友|旧友|联姻|友/.test(label)) return '盟友';
        if (/君臣|主公|相父|谋|将|帅|臣|师|降|衣钵|传人/.test(label)) return '君臣';
        if (/父|子|弟|兄|夫|舅|叔|甥|侄|妻|女/.test(label)) return '亲缘';
        return '其他';
    }

    function countsFor(id) {
        var c = {};
        var edges = (window.RELATION_GRAPH && window.RELATION_GRAPH.edges) || [];
        edges.forEach(function (e) {
            if (e.from === id || e.to === id) {
                var k = relCat(e.label);
                c[k] = (c[k] || 0) + 1;
            }
        });
        return c;
    }

    function injectCSS() {
        if (document.getElementById('rel-lens-style')) return;
        var st = document.createElement('style');
        st.id = 'rel-lens-style';
        st.textContent =
            '.rel-lens{margin-top:1.5rem;padding-top:1.25rem;border-top:1px solid rgba(255,255,255,.1);}'
            + '.rel-lens-label{font-size:11px;letter-spacing:1px;color:rgba(197,162,110,.75);margin-bottom:10px;}'
            + '.rel-lens-btns{display:flex;flex-wrap:wrap;gap:8px;}'
            + '.rel-lens-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:99px;'
            + 'border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.02);color:#D4C9AF;font-size:12.5px;'
            + 'cursor:pointer;transition:.18s;font-family:inherit;}'
            + '.rel-lens-btn:hover{border-color:var(--rc,#C5A26E);background:rgba(255,255,255,.06);color:#fff;}'
            + '.rel-lens-btn b{color:var(--rc,#C5A26E);font-weight:700;}'
            + '.rel-lens-btn .rl-dot{width:8px;height:8px;border-radius:50%;}'
            + '.rel-lens-btn.rl-all{border-color:rgba(197,162,110,.4);}'
            + '.rel-lens-btn.rl-all b{color:#C5A26E;}';
        document.head.appendChild(st);
    }

    function enhance(id) {
        var content = document.getElementById('dossier-content');
        if (!content || content.querySelector('.rel-lens')) return;
        if (!window.RELATION_GRAPH) return;
        var c = countsFor(id);
        var total = Object.keys(c).reduce(function (s, k) { return s + c[k]; }, 0);
        if (!total) return;

        injectCSS();
        var name = (window.DEMO_DOSSIERS && window.DEMO_DOSSIERS[id] && window.DEMO_DOSSIERS[id].name) || '';
        var lens = document.createElement('div');
        lens.className = 'rel-lens';
        var catBtns = CATS.filter(function (t) { return c[t.key]; }).map(function (t) {
            return '<button type="button" class="rel-lens-btn" data-lens-cat="' + t.key + '" style="--rc:' + t.color + '">'
                + '<span class="rl-dot" style="background:' + t.color + '"></span>' + t.key + ' <b>' + c[t.key] + '</b></button>';
        }).join('');
        lens.innerHTML =
            '<div class="rel-lens-label">关系透镜 · 在英雄星图中聚焦「' + name + '」的关系</div>'
            + '<div class="rel-lens-btns">'
            + '<button type="button" class="rel-lens-btn rl-all" data-lens-cat="all">全部关系 <b>' + total + '</b></button>'
            + catBtns + '</div>';

        // 插到「关系迷你图」块之后（无则插到「关键关系」块之后）
        var mini = content.querySelector('#dossier-mini-graph');
        var anchor = (mini && mini.parentElement) || (content.querySelector('#dossier-relations') || {}).parentElement;
        if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(lens, anchor.nextSibling);
        else content.appendChild(lens);

        lens.querySelectorAll('[data-lens-cat]').forEach(function (b) {
            b.addEventListener('click', function () { jumpToGraph(id, b.getAttribute('data-lens-cat')); });
        });
    }

    function jumpToGraph(id, cat) {
        if (window.closeDossier) window.closeDossier();
        setTimeout(function () {
            var wrap = document.getElementById('force-graph-wrap') || document.querySelector('.relation-graph-wrap');
            if (wrap && wrap.scrollIntoView) wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
            var api = window._forceGraphApi;
            if (api && api.focusRelation) {
                // 等滚动开始再聚焦，确保图已可见
                setTimeout(function () { api.focusRelation(id, cat); }, 240);
            }
            // 同步星图里关系筛选行的高亮态
            document.querySelectorAll('[data-graph-relation]').forEach(function (x) {
                x.classList.toggle('rel-active', x.getAttribute('data-graph-relation') === cat);
            });
            // 派系筛选复位（避免叠加）
            document.querySelectorAll('[data-graph-faction]').forEach(function (b, i) {
                b.classList.toggle('active', i === 0);
                if (i !== 0) b.classList.remove('bg-[#C5A26E]', 'text-black');
            });
            if (window.showToast) {
                var nm = (window.DEMO_DOSSIERS && window.DEMO_DOSSIERS[id] && window.DEMO_DOSSIERS[id].name) || '';
                showToast(cat === 'all' ? ('星图已聚焦「' + nm + '」的全部关系') : ('星图已聚焦「' + nm + '」的' + cat + '关系'));
            }
        }, 360);
    }

    function wrap() {
        if (typeof window.openDossier !== 'function') return;
        var orig = window.openDossier;
        window.openDossier = function (id) {
            var r = orig.apply(this, arguments);
            setTimeout(function () { try { enhance(id); } catch (e) {} }, 90);
            return r;
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', wrap);
    } else {
        wrap();
    }
})();

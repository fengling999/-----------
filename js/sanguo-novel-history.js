/* ============================================================
   三国演义：命运档案馆 — 「演义 vs 正史」缝隙滑块
   把人物卷宗里的静态对照表升级为可拖动的 before/after 揭示交互。
   交互即叙事：向左揭演义（暖·戏剧），向右揭正史（冷·档案）。
   纯原生 · 零依赖 · 自包含。增强 openDossier，不改 app.js 模板。
   ============================================================ */
(function () {
    'use strict';

    var GOLD = '#C5A26E';
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var drag = { active: false, el: null, track: null };

    function injectCSS() {
        if (document.getElementById('nh-style')) return;
        var css = ''
            + '.nh-slider{--x:50%;margin-top:6px;border:1px solid rgba(197,162,110,.18);border-radius:18px;'
            + 'overflow:hidden;background:#0b0b0b;user-select:none;}'
            + '.nh-banner{display:flex;align-items:center;justify-content:space-between;gap:10px;'
            + 'padding:12px 18px;border-bottom:1px solid rgba(255,255,255,.06);font-size:11px;letter-spacing:2px;}'
            + '.nh-side-l{color:#E0B87A;font-weight:600;}'
            + '.nh-side-r{color:#9FB2BD;font-weight:600;}'
            + '.nh-tagline{color:rgba(255,255,255,.45);font-size:11px;letter-spacing:3px;text-align:center;flex:1;}'
            + '.nh-track{position:relative;width:100%;touch-action:pan-y;cursor:ew-resize;}'
            + '.nh-side{position:absolute;inset:0;padding:18px;box-sizing:border-box;}'
            + '.nh-novel{background:radial-gradient(120% 140% at 0% 0%,rgba(139,58,42,.22),rgba(20,12,8,.95));'
            + 'clip-path:inset(0 calc(100% - var(--x)) 0 0);}'
            + '.nh-history{background:radial-gradient(120% 140% at 100% 0%,rgba(90,98,112,.20),rgba(8,12,14,.96));'
            + 'clip-path:inset(0 0 0 var(--x));}'
            + '.nh-row{display:flex;flex-direction:column;gap:5px;padding:12px 0;box-sizing:border-box;}'
            + '.nh-history .nh-row{align-items:flex-end;text-align:right;}'
            + '.nh-row + .nh-row{border-top:1px solid rgba(255,255,255,.05);}'
            + '.nh-item{font-size:12px;letter-spacing:1px;font-weight:600;}'
            + '.nh-novel .nh-item{color:#E8C896;}.nh-history .nh-item{color:#AEBCC6;}'
            + '.nh-tag{font-size:9px;letter-spacing:2px;text-transform:uppercase;opacity:.6;}'
            + '.nh-novel .nh-tag{color:#E0B87A;}.nh-history .nh-tag{color:#9FB2BD;}'
            + '.nh-text{font-size:13.5px;line-height:1.75;}'
            + '.nh-novel .nh-text{color:rgba(232,214,184,.92);font-family:Georgia,"Noto Serif SC",serif;}'
            + '.nh-history .nh-text{color:rgba(190,200,208,.9);}'
            + '.nh-divider{position:absolute;top:0;bottom:0;left:var(--x);width:2px;z-index:5;'
            + 'background:linear-gradient(to bottom,transparent,'+GOLD+' 12%,'+GOLD+' 88%,transparent);'
            + 'transform:translateX(-1px);cursor:ew-resize;touch-action:none;outline:none;}'
            + '.nh-divider:focus-visible{box-shadow:0 0 0 2px rgba(197,162,110,.6);}'
            + '.nh-handle{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:40px;height:40px;'
            + 'border-radius:50%;background:#0a0a0a;border:1.5px solid '+GOLD+';color:'+GOLD+';display:flex;'
            + 'align-items:center;justify-content:center;font-size:15px;box-shadow:0 0 18px rgba(197,162,110,.4);}'
            + '.nh-slider:not(.nh-touched) .nh-handle{animation:nhBreathe 2.2s ease-in-out infinite;}'
            + '@keyframes nhBreathe{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.12)}}'
            + '.nh-dragging{cursor:ew-resize;}.nh-dragging .nh-track{cursor:ew-resize;}'
            + '.nh-hint{padding:9px 18px;font-size:10px;letter-spacing:2px;color:rgba(255,255,255,.32);'
            + 'border-top:1px solid rgba(255,255,255,.05);text-align:center;}'
            + '@media(max-width:640px){.nh-tagline{font-size:9px;letter-spacing:1px}.nh-side{padding:14px}'
            + '.nh-handle{width:46px;height:46px}}';
        var st = document.createElement('style');
        st.id = 'nh-style';
        st.textContent = css;
        document.head.appendChild(st);
    }

    function esc(s) { return String(s == null ? '' : s); }

    function rowHtml(side, r) {
        var tag = side === 'novel' ? '演义 · 罗贯中' : '正史 · 陈寿';
        var txt = side === 'novel' ? r.novel : r.history;
        return '<div class="nh-row"><div class="nh-item">' + esc(r.item) + '</div>'
            + '<div class="nh-tag">' + tag + '</div>'
            + '<div class="nh-text">' + esc(txt) + '</div></div>';
    }

    function build(rows) {
        injectCSS();
        var novelRows = rows.map(function (r) { return rowHtml('novel', r); }).join('');
        var histRows = rows.map(function (r) { return rowHtml('history', r); }).join('');
        var el = document.createElement('div');
        el.className = 'nh-slider';
        el.innerHTML =
            '<div class="nh-banner"><span class="nh-side-l">演义</span>'
            + '<span class="nh-tagline">← 拖动 · 揭开虚构与真实的缝隙 →</span>'
            + '<span class="nh-side-r">正史</span></div>'
            + '<div class="nh-track">'
            + '<div class="nh-side nh-novel">' + novelRows + '</div>'
            + '<div class="nh-side nh-history">' + histRows + '</div>'
            + '<div class="nh-divider" tabindex="0" role="slider" aria-label="演义正史对照滑块" '
            + 'aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><div class="nh-handle">⇆</div></div>'
            + '</div>'
            + '<div class="nh-hint">同一事件，演义如何写 · 正史如何记 — 拖动揭示</div>';
        return el;
    }

    function equalize(el) {
        var novel = el.querySelector('.nh-novel');
        var hist = el.querySelector('.nh-history');
        var track = el.querySelector('.nh-track');
        var nr = novel.querySelectorAll('.nh-row');
        var hr = hist.querySelectorAll('.nh-row');
        for (var i = 0; i < nr.length; i++) { nr[i].style.height = 'auto'; hr[i].style.height = 'auto'; }
        // 下一帧测量，取每行最大高度对齐两侧
        requestAnimationFrame(function () {
            for (var i = 0; i < nr.length; i++) {
                var h = Math.max(nr[i].offsetHeight, hr[i].offsetHeight);
                nr[i].style.height = h + 'px';
                hr[i].style.height = h + 'px';
            }
            track.style.height = novel.scrollHeight + 'px';
        });
    }

    function setX(el, pct) {
        pct = Math.max(6, Math.min(94, pct));
        el.style.setProperty('--x', pct + '%');
        var div = el.querySelector('.nh-divider');
        if (div) div.setAttribute('aria-valuenow', Math.round(pct));
        var tag = el.querySelector('.nh-tagline');
        if (tag) {
            if (pct < 38) tag.textContent = '罗贯中如此写下 ·「演义」';
            else if (pct > 62) tag.textContent = '陈寿如此记载 ·「正史」';
            else tag.textContent = '← 演义　拖动揭开缝隙　正史 →';
        }
    }

    function pctFromClientX(track, clientX) {
        var r = track.getBoundingClientRect();
        return ((clientX - r.left) / r.width) * 100;
    }

    function init(el) {
        var track = el.querySelector('.nh-track');
        var div = el.querySelector('.nh-divider');

        function begin(clientX) {
            drag.active = true; drag.el = el; drag.track = track;
            el.classList.add('nh-dragging', 'nh-touched');
            setX(el, pctFromClientX(track, clientX));
        }
        div.addEventListener('pointerdown', function (e) { e.preventDefault(); begin(e.clientX); });
        track.addEventListener('pointerdown', function (e) {
            if (e.target.closest('.nh-divider')) return;
            el.classList.add('nh-touched');
            begin(e.clientX);
        });
        div.addEventListener('keydown', function (e) {
            var cur = parseFloat(el.style.getPropertyValue('--x')) || 50;
            if (e.key === 'ArrowLeft') { el.classList.add('nh-touched'); setX(el, cur - 4); e.preventDefault(); }
            else if (e.key === 'ArrowRight') { el.classList.add('nh-touched'); setX(el, cur + 4); e.preventDefault(); }
        });

        equalize(el);
        setX(el, 50);
        // 入场轻推一下引导（非 reduce）
        if (!reduceMotion) {
            setTimeout(function () { setX(el, 42); }, 500);
            setTimeout(function () { setX(el, 58); }, 850);
            setTimeout(function () { setX(el, 50); }, 1200);
        }
    }

    // 全局拖动（一次绑定，避免每个滑块泄漏监听）
    document.addEventListener('pointermove', function (e) {
        if (!drag.active || !drag.el) return;
        setX(drag.el, pctFromClientX(drag.track, e.clientX));
    });
    document.addEventListener('pointerup', function () {
        if (drag.el) drag.el.classList.remove('nh-dragging');
        drag.active = false; drag.el = null; drag.track = null;
    });
    window.addEventListener('resize', function () {
        document.querySelectorAll('.nh-slider').forEach(function (el) {
            if (el.isConnected) equalize(el);
        });
    });

    /* ---------- 接管卷宗对照面板 ---------- */
    function enhance(id) {
        var root = document.getElementById('dossier-compare-root');
        if (!root || root.dataset.nh) return;
        var d = (window.DEMO_DOSSIERS || {})[id] || {};
        var rows = d.novelVsHistory || [];
        if (!rows.length) return;
        root.dataset.nh = '1';
        var tabs = root.querySelector('.flex.gap-2');
        if (tabs) tabs.remove();
        var list = root.querySelector('.space-y-3');
        var slider = build(rows);
        if (list) list.replaceWith(slider); else root.appendChild(slider);
        init(slider);
    }

    function wrap() {
        if (typeof window.openDossier !== 'function') return;
        var orig = window.openDossier;
        window.openDossier = function (id) {
            var r = orig.apply(this, arguments);
            setTimeout(function () { try { enhance(id); } catch (e) {} }, 60);
            return r;
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', wrap);
    } else {
        wrap();
    }
})();

/* ============================================================
   三国演义：命运档案馆 — 战役多视角「同屏对比」
   把一场战役的多个导演视角并排、同步播放，可一根滑块同时拖动，
   逐帧对比"周瑜视角 vs 曹操视角"。纯原生 · 自包含。
   公开：window.playBattleCompare(battleId)
   ============================================================ */
(function () {
    'use strict';

    var GOLD = '#C5A26E';

    function injectCSS() {
        if (document.getElementById('battle-compare-style')) return;
        var css = ''
            + '.war-compare-btn{display:inline-flex;align-items:center;gap:6px;margin-left:10px;padding:10px 18px;'
            + 'border-radius:99px;border:1px solid rgba(197,162,110,.45);background:rgba(197,162,110,.08);color:'+GOLD+';'
            + 'font-size:13px;letter-spacing:1px;cursor:pointer;transition:.18s;font-family:inherit;vertical-align:middle;}'
            + '.war-compare-btn:hover{background:'+GOLD+';color:#0a0a0a;}'
            + '.war-compare-btn span{font-size:14px;}'
            + '#battle-compare-modal{position:fixed;inset:0;z-index:130;background:#000;display:flex;flex-direction:column;'
            + 'opacity:0;transition:opacity .35s;font-family:"Noto Sans SC",system-ui,sans-serif;}'
            + '#battle-compare-modal.is-open{opacity:1;}'
            + '.bcm-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 22px;'
            + 'background:linear-gradient(to bottom,rgba(0,0,0,.85),transparent);}'
            + '.bcm-title{color:#fff;font-size:15px;}.bcm-title b{color:'+GOLD+';font-family:Georgia,serif;font-size:18px;margin-right:8px;}'
            + '.bcm-eyebrow{font-size:10px;letter-spacing:4px;color:rgba(197,162,110,.7);text-transform:uppercase;margin-bottom:3px;}'
            + '.bcm-x{cursor:pointer;color:rgba(255,255,255,.6);font-size:30px;line-height:1;width:42px;height:42px;'
            + 'display:flex;align-items:center;justify-content:center;border-radius:50%;transition:.2s;flex:0 0 auto;}'
            + '.bcm-x:hover{color:#fff;background:rgba(255,255,255,.12);}'
            + '.bcm-grid{flex:1;display:grid;gap:6px;padding:0 12px;min-height:0;}'
            + '.bcm-cell{position:relative;background:#050505;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,.08);min-height:0;}'
            + '.bcm-cell video{width:100%;height:100%;object-fit:cover;background:#000;display:block;}'
            + '.bcm-cell-label{position:absolute;top:0;left:0;right:0;padding:12px 14px;z-index:2;pointer-events:none;'
            + 'background:linear-gradient(to bottom,rgba(0,0,0,.7),transparent);}'
            + '.bcm-cell-label .l-tag{font-size:10px;letter-spacing:2px;color:rgba(197,162,110,.85);}'
            + '.bcm-cell-label .l-name{color:#fff;font-size:16px;font-weight:600;margin-top:2px;font-family:Georgia,"Noto Serif SC",serif;}'
            + '.bcm-audio{position:absolute;bottom:12px;right:12px;z-index:3;width:38px;height:38px;border-radius:50%;'
            + 'border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.5);color:#fff;font-size:15px;cursor:pointer;'
            + 'display:flex;align-items:center;justify-content:center;transition:.2s;}'
            + '.bcm-audio:hover{border-color:'+GOLD+';color:'+GOLD+';}'
            + '.bcm-audio.on{background:'+GOLD+';color:#0a0a0a;border-color:'+GOLD+';}'
            + '.bcm-ctrl{display:flex;align-items:center;gap:16px;padding:16px 24px calc(16px + env(safe-area-inset-bottom));'
            + 'background:linear-gradient(to top,rgba(0,0,0,.85),transparent);}'
            + '.bcm-play{width:50px;height:50px;border-radius:50%;border:1px solid '+GOLD+';background:rgba(0,0,0,.4);'
            + 'color:'+GOLD+';font-size:18px;cursor:pointer;flex:0 0 auto;display:flex;align-items:center;justify-content:center;}'
            + '.bcm-play:hover{background:'+GOLD+';color:#0a0a0a;}'
            + '.bcm-scrub{flex:1;height:5px;-webkit-appearance:none;appearance:none;background:rgba(255,255,255,.15);'
            + 'border-radius:3px;cursor:pointer;outline:none;}'
            + '.bcm-scrub::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:15px;border-radius:50%;background:'+GOLD+';cursor:pointer;box-shadow:0 0 8px '+GOLD+';}'
            + '.bcm-scrub::-moz-range-thumb{width:15px;height:15px;border:0;border-radius:50%;background:'+GOLD+';cursor:pointer;}'
            + '.bcm-time{color:rgba(255,255,255,.65);font-size:12px;letter-spacing:1px;flex:0 0 auto;min-width:96px;text-align:right;font-variant-numeric:tabular-nums;}'
            + '.bcm-hint{text-align:center;font-size:10px;letter-spacing:2px;color:rgba(255,255,255,.35);padding-bottom:10px;}'
            + '@media(max-width:760px){.bcm-grid{grid-template-columns:1fr !important;overflow-y:auto;}'
            + '.bcm-cell{min-height:38vh;}.bcm-time{min-width:74px;font-size:11px;}}';
        var st = document.createElement('style');
        st.id = 'battle-compare-style';
        st.textContent = css;
        document.head.appendChild(st);
    }

    function fmt(t) {
        if (!t || !isFinite(t)) return '0:00';
        var m = Math.floor(t / 60), s = Math.floor(t % 60);
        return m + ':' + (s < 10 ? '0' : '') + s;
    }

    var modal = null, videos = [], master = null, raf = 0, onKeyRef = null;

    function close() {
        if (!modal) return;
        cancelAnimationFrame(raf);
        videos.forEach(function (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} });
        modal.classList.remove('is-open');
        var m = modal; modal = null; videos = []; master = null;
        setTimeout(function () { if (m && m.parentElement) m.remove(); }, 360);
        document.body.style.overflow = '';
        if (onKeyRef) document.removeEventListener('keydown', onKeyRef);
    }

    function playBattleCompare(battleId) {
        var g = (window.BATTLE_GROUPS || []).find(function (b) { return b.id === battleId; });
        if (!g) return;
        var persps = (g.perspectives || []).filter(function (p) { return p.src; });
        if (persps.length < 2) { window.showToast && window.showToast('该战役暂只有单一视角'); return; }
        persps = persps.slice(0, 4); // 最多 4 屏

        injectCSS();
        if (modal) close();

        modal = document.createElement('div');
        modal.id = 'battle-compare-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-label', g.name + ' 多视角同屏对比');

        var cols = persps.length >= 3 ? 2 : persps.length; // 2→并排 3/4→2x2
        var cells = persps.map(function (p, i) {
            return '<div class="bcm-cell">'
                + '<div class="bcm-cell-label"><div class="l-tag">视角 ' + (i + 1) + '</div><div class="l-name">' + (p.label || '') + '</div></div>'
                + '<video playsinline preload="auto" muted><source src="' + p.src + '" type="video/mp4"></video>'
                + '<button type="button" class="bcm-audio" data-ix="' + i + '" aria-label="此视角声音" title="只听此视角声音">🔇</button>'
                + '</div>';
        }).join('');

        modal.innerHTML =
            '<div class="bcm-head"><div><div class="bcm-eyebrow">多视角同屏 · 同步对比</div>'
            + '<div class="bcm-title"><b>' + g.name + '</b>' + (g.year ? (g.year + ' · ') : '') + (g.place || '') + '　·　' + persps.length + ' 个视角</div></div>'
            + '<div class="bcm-x" id="bcm-x" aria-label="关闭">×</div></div>'
            + '<div class="bcm-grid" style="grid-template-columns:repeat(' + cols + ',1fr)">' + cells + '</div>'
            + '<div class="bcm-ctrl">'
            + '<button class="bcm-play" id="bcm-play" aria-label="播放/暂停">❚❚</button>'
            + '<input type="range" class="bcm-scrub" id="bcm-scrub" min="0" max="1000" value="0" aria-label="同步进度">'
            + '<div class="bcm-time" id="bcm-time">0:00 / 0:00</div></div>'
            + '<div class="bcm-hint">所有视角同步播放 · 拖动滑块逐帧对比 · 点右下 🔇 单独收听某一视角 · ESC 退出</div>';

        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';
        void modal.offsetWidth;            // 强制重排，避免后台标签 rAF 节流导致不淡入
        modal.classList.add('is-open');

        videos = [].slice.call(modal.querySelectorAll('video'));
        master = videos[0];
        var playBtn = modal.querySelector('#bcm-play');
        var scrub = modal.querySelector('#bcm-scrub');
        var timeEl = modal.querySelector('#bcm-time');

        function playAll() { videos.forEach(function (v) { v.play().catch(function () {}); }); playBtn.textContent = '❚❚'; }
        function pauseAll() { videos.forEach(function (v) { v.pause(); }); playBtn.textContent = '▶'; }
        function toggle() { (master.paused ? playAll : pauseAll)(); }

        playBtn.addEventListener('click', toggle);
        modal.querySelector('#bcm-x').addEventListener('click', close);

        // 同步：以 master 为准，drift>0.25s 拉回
        function loop() {
            if (!master) return;
            var d = master.duration || 0;
            if (d) {
                scrub.value = String(Math.round(master.currentTime / d * 1000));
                timeEl.textContent = fmt(master.currentTime) + ' / ' + fmt(d);
            }
            videos.forEach(function (v) {
                if (v !== master && v.duration && Math.abs(v.currentTime - master.currentTime) > 0.25) {
                    try { v.currentTime = Math.min(master.currentTime, v.duration - 0.05); } catch (e) {}
                }
            });
            raf = requestAnimationFrame(loop);
        }
        raf = requestAnimationFrame(loop);

        var seeking = false;
        scrub.addEventListener('input', function () {
            var d = master.duration || 0;
            var t = (scrub.value / 1000) * d;
            seeking = true;
            videos.forEach(function (v) { if (v.duration) { try { v.currentTime = Math.min(t, v.duration - 0.05); } catch (e) {} } });
            timeEl.textContent = fmt(t) + ' / ' + fmt(d);
        });

        // 单视角收听：点某格 🔇 → 只此格出声
        modal.querySelectorAll('.bcm-audio').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var ix = +btn.getAttribute('data-ix');
                var turnOn = videos[ix].muted;
                videos.forEach(function (v, i) { v.muted = !(turnOn && i === ix); });
                modal.querySelectorAll('.bcm-audio').forEach(function (b, i) {
                    b.classList.toggle('on', turnOn && i === ix);
                    b.textContent = (turnOn && i === ix) ? '🔊' : '🔇';
                });
            });
        });

        onKeyRef = function (e) {
            if (e.key === 'Escape') close();
            else if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); toggle(); }
        };
        document.addEventListener('keydown', onKeyRef);

        playAll();
    }

    window.playBattleCompare = playBattleCompare;

    /* ---------- 给多视角战役卡注入「同屏对比」入口 ---------- */
    function injectButtons() {
        document.querySelectorAll('.war-imax-play-btn[data-battle]').forEach(function (btn) {
            var host = btn.parentElement;
            if (!host || host.querySelector('[data-battle-compare]')) return;
            var id = btn.getAttribute('data-battle');
            var g = (window.BATTLE_GROUPS || []).find(function (b) { return b.id === id; });
            if (!g || (g.perspectives || []).filter(function (p) { return p.src; }).length < 2) return;
            injectCSS();
            var cmp = document.createElement('button');
            cmp.type = 'button';
            cmp.className = 'war-compare-btn';
            cmp.setAttribute('data-battle-compare', id);
            cmp.innerHTML = '<span>⊟</span> 多视角同屏';
            cmp.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); playBattleCompare(id); });
            btn.insertAdjacentElement('afterend', cmp);
        });
    }

    function startObserving() {
        injectButtons();
        var root = document.getElementById('battle-groups') || document.body;
        var obs = new MutationObserver(function () {
            clearTimeout(startObserving._t);
            startObserving._t = setTimeout(injectButtons, 120);
        });
        obs.observe(root, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { setTimeout(startObserving, 400); });
    } else {
        setTimeout(startObserving, 400);
    }
})();

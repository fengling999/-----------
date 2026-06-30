/* ============================================================
   三国演义：命运档案馆 — 旗舰电影漫游 (Cinematic Journey Player)
   将 CURATED_JOURNEYS 升级为全屏 on-rails 电影体验。
   纯原生 · 零依赖 · 自包含（自注入样式）。
   公开：window.SANGUO_CINEMA = { open, close, isOpen }
   ============================================================ */
(function () {
    'use strict';

    var GOLD = '#C5A26E';
    var FCOLOR = { '蜀': '#8C5A3A', '魏': '#5A6270', '吴': '#2A5F4E', '群雄': '#8C1F1F' };
    var STEP_DURATION = 7000;      // 非视频幕自动推进时长(ms)
    var BATTLE_CAP = 22000;        // 视频幕安全上限(ms)
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var S = {
        journey: null, idx: 0, playing: false, muted: true,
        raf: 0, stepStart: 0, stepDur: STEP_DURATION, video: null, root: null, open: false,
        intro: false, introTimer: 0, countTimer: 0, audioOn: false, ended: false
    };

    /* ---------- 数据接口 ---------- */
    function portrait(id) {
        var pid = (window.PORTRAIT_ALIASES || {})[id] || id;
        var v = window.PORTRAIT_VERSION ? ('?v=' + window.PORTRAIT_VERSION) : '';
        return {
            webp: 'assets/characters/' + pid + '-main.webp' + v,
            jpg: 'assets/characters/' + pid + '-main.jpg' + v
        };
    }
    function portraitPos() {
        var ps = window.PORTRAIT_STYLE || {};
        return ps.objectPosition || 'center 14%';
    }
    function portraitFilter() {
        var ps = window.PORTRAIT_STYLE || {};
        return ps.filter || 'contrast(1.02) saturate(1.05)';
    }
    function sceneOf(step) {
        return (window.SANGUO_SCENES && window.SANGUO_SCENES.resolveJourneyScene)
            ? window.SANGUO_SCENES.resolveJourneyScene(step) : null;
    }
    function sceneStyle() {
        var ss = window.SCENE_STYLE || {};
        return ss.wide || { objectPosition: 'center 42%', filter: 'contrast(1.05) saturate(1.12) brightness(0.98)' };
    }
    function dossier(id) { return (window.DEMO_DOSSIERS || {})[id] || {}; }
    function battleOf(step) {
        var g = (window.BATTLE_GROUPS || []).find(function (b) { return b.id === step.battleId; });
        var p = g && g.perspectives && g.perspectives[step.perspective || 0];
        return { group: g, p: p };
    }
    function factionColor(f) { return FCOLOR[f] || GOLD; }

    /* ---------- 样式（一次注入） ---------- */
    function injectCSS() {
        if (document.getElementById('cinema-style')) return;
        var css = ''
            + '#cinema-root{position:fixed;inset:0;z-index:120;background:#000;opacity:0;visibility:hidden;'
            + 'transition:opacity .5s ease;font-family:"Noto Sans SC",system-ui,sans-serif;}'
            + '#cinema-root.is-open{opacity:1;visibility:visible;}'
            + '.cinema-stage{position:absolute;inset:0;overflow:hidden;}'
            + '.cinema-layer{position:absolute;inset:0;opacity:0;transition:opacity .6s ease;}'
            + '.cinema-layer.is-live{opacity:1;}'
            + '.cinema-bg{position:absolute;inset:0;overflow:hidden;}'
            + '.cinema-portrait{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;'
            + 'filter:contrast(1.02) saturate(1.05);transform:scale(1.04);}'
            + '.cinema-scene{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;'
            + 'filter:contrast(1.05) saturate(1.12) brightness(0.98);transform:scale(1.03);}'
            + '.cinema-bg.kenburns .cinema-portrait,.cinema-bg.kenburns .cinema-scene{'
            + 'animation:cinemaKB 12s ease-out forwards;}'
            + '.cinema-bg.kenburns .cinema-portrait{transform-origin:50% 14%;}'
            + '@keyframes cinemaKB{from{transform:scale(1.03)}to{transform:scale(1.15)}}'
            + '.cinema-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center center;background:#000;'
            + 'filter:contrast(1.05) saturate(1.08) brightness(.96);}'
            + '.cinema-scrim{position:absolute;inset:0;background:'
            + 'radial-gradient(120% 80% at 50% 30%,transparent 30%,rgba(0,0,0,.55) 100%),'
            + 'linear-gradient(to top,rgba(0,0,0,.92) 0%,rgba(0,0,0,.35) 40%,rgba(0,0,0,.2) 70%,rgba(0,0,0,.5) 100%);}'
            + '.cinema-grain{position:absolute;inset:0;opacity:.5;pointer-events:none;'
            + 'background-image:radial-gradient(#222 .8px,transparent 1px);background-size:5px 5px;}'
            /* letterbox 遮幅 */
            + '.cinema-bar{position:absolute;left:0;right:0;height:7vh;background:#000;z-index:5;pointer-events:none;}'
            + '.cinema-bar.top{top:0}.cinema-bar.bot{bottom:0}'
            /* 下沿字幕 */
            + '.cinema-lower{position:absolute;left:0;right:0;bottom:11vh;z-index:6;padding:0 8vw;'
            + 'max-width:1100px;margin:0 auto;text-align:left;}'
            + '.cinema-eyebrow{font-size:11px;letter-spacing:5px;color:rgba(197,162,110,.85);text-transform:uppercase;margin-bottom:14px;}'
            + '.cinema-title{font-family:Georgia,"Noto Serif SC",serif;color:#fff;font-weight:700;'
            + 'font-size:clamp(34px,6vw,76px);line-height:.98;letter-spacing:-2px;margin:0;}'
            + '.cinema-sub{color:'+GOLD+';font-size:clamp(14px,1.6vw,20px);margin-top:10px;font-weight:300;letter-spacing:1px;}'
            + '.cinema-caption{color:rgba(230,224,210,.82);font-size:clamp(14px,1.5vw,18px);line-height:1.7;margin-top:18px;max-width:680px;}'
            + '.cinema-quote{font-family:Georgia,"Noto Serif SC",serif;color:#fff;font-size:clamp(20px,2.6vw,34px);'
            + 'line-height:1.5;margin-top:6px;font-weight:300;}'
            + '.cinema-year{font-family:Georgia,serif;color:'+GOLD+';font-weight:700;font-size:clamp(56px,13vw,150px);'
            + 'line-height:.9;letter-spacing:-4px;opacity:.9;}'
            /* 入场动效 */
            + '.cinema-anim{opacity:0;transform:translateY(22px);animation:cinemaUp .9s cubic-bezier(.2,.7,.2,1) forwards;}'
            + '.cinema-anim.d1{animation-delay:.15s}.cinema-anim.d2{animation-delay:.32s}.cinema-anim.d3{animation-delay:.5s}'
            + '@keyframes cinemaUp{to{opacity:1;transform:none}}'
            /* 顶部进度 */
            + '.cinema-prog{position:absolute;top:0;left:0;right:0;height:3px;z-index:8;background:rgba(255,255,255,.08);}'
            + '.cinema-prog-fill{height:100%;width:0;background:'+GOLD+';box-shadow:0 0 12px '+GOLD+';}'
            /* 控制条 */
            + '.cinema-ctrl{position:absolute;left:0;right:0;bottom:0;z-index:9;display:flex;align-items:center;gap:14px;'
            + 'padding:18px 24px calc(18px + env(safe-area-inset-bottom));background:linear-gradient(to top,rgba(0,0,0,.8),transparent);}'
            + '.cinema-btn{width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.2);'
            + 'background:rgba(0,0,0,.35);color:#fff;font-size:16px;display:flex;align-items:center;justify-content:center;'
            + 'cursor:pointer;transition:.2s;flex:0 0 auto;}'
            + '.cinema-btn:hover{border-color:'+GOLD+';color:'+GOLD+';}'
            + '.cinema-btn.play{width:54px;height:54px;border-color:'+GOLD+';color:'+GOLD+';font-size:20px;}'
            + '.cinema-dots{display:flex;gap:7px;flex:1 1 auto;flex-wrap:wrap;align-items:center;}'
            + '.cinema-dot{width:22px;height:4px;border-radius:2px;background:rgba(255,255,255,.18);cursor:pointer;transition:.25s;}'
            + '.cinema-dot.done{background:rgba(197,162,110,.55);}'
            + '.cinema-dot.live{background:'+GOLD+';width:34px;box-shadow:0 0 10px '+GOLD+';}'
            + '.cinema-meta{color:rgba(255,255,255,.55);font-size:12px;letter-spacing:2px;flex:0 0 auto;min-width:64px;text-align:right;}'
            + '.cinema-top{position:absolute;top:7vh;left:0;right:0;z-index:7;display:flex;justify-content:space-between;'
            + 'align-items:center;padding:18px 24px;}'
            + '.cinema-jtitle{color:rgba(255,255,255,.85);font-size:13px;letter-spacing:3px;}'
            + '.cinema-jtitle b{color:'+GOLD+';font-weight:600;}'
            + '.cinema-x{cursor:pointer;color:rgba(255,255,255,.6);font-size:30px;line-height:1;width:40px;height:40px;'
            + 'display:flex;align-items:center;justify-content:center;border-radius:50%;transition:.2s;}'
            + '.cinema-x:hover{color:#fff;background:rgba(255,255,255,.1);}'
            + '.cinema-hint{position:absolute;top:50%;z-index:7;transform:translateY(-50%);color:rgba(255,255,255,.25);'
            + 'font-size:13px;letter-spacing:2px;pointer-events:none;user-select:none;}'
            + '.cinema-hint.l{left:24px}.cinema-hint.r{right:24px}'
            /* 片头标题卡 */
            + '.cinema-intro{position:absolute;inset:0;z-index:10;display:flex;flex-direction:column;'
            + 'align-items:center;justify-content:center;text-align:center;padding:0 8vw;background:#000;cursor:pointer;}'
            + '.cinema-intro .ci-eyebrow{font-size:12px;letter-spacing:7px;color:rgba(197,162,110,.8);text-transform:uppercase;'
            + 'opacity:0;animation:cinemaUp 1s ease .2s forwards;}'
            + '.cinema-intro .ci-title{font-family:Georgia,"Noto Serif SC",serif;color:#fff;font-weight:700;'
            + 'font-size:clamp(46px,10vw,128px);line-height:.92;letter-spacing:-3px;margin:26px 0 0;'
            + 'opacity:0;transform:translateY(26px);animation:cinemaUp 1.1s cubic-bezier(.2,.7,.2,1) .45s forwards;}'
            + '.cinema-intro .ci-rule{width:0;height:1px;background:'+GOLD+';margin:30px 0;'
            + 'animation:ciRule 1.2s ease 1s forwards;}'
            + '@keyframes ciRule{to{width:min(420px,60vw)}}'
            + '.cinema-intro .ci-sub{color:'+GOLD+';font-size:clamp(15px,2vw,22px);letter-spacing:3px;font-weight:300;'
            + 'opacity:0;animation:cinemaUp 1s ease .9s forwards;}'
            + '.cinema-intro .ci-summary{color:rgba(230,224,210,.7);font-size:clamp(14px,1.5vw,18px);line-height:1.8;'
            + 'max-width:600px;margin-top:22px;opacity:0;animation:cinemaUp 1.1s ease 1.2s forwards;}'
            + '.cinema-intro .ci-go{margin-top:40px;color:rgba(255,255,255,.5);font-size:12px;letter-spacing:4px;'
            + 'opacity:0;animation:cinemaUp 1s ease 1.6s forwards, ciPulse 2.4s ease 2.6s infinite;}'
            + '@keyframes ciPulse{0%,100%{opacity:.5}50%{opacity:.9}}'
            + '#cinema-root.is-intro .cinema-ctrl,#cinema-root.is-intro .cinema-prog,'
            + '#cinema-root.is-intro .cinema-hint,#cinema-root.is-intro .cinema-top{opacity:0;pointer-events:none;transition:opacity .4s;}'
            /* 黑场倒数引导片头 */
            + '.cinema-leader{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;'
            + 'z-index:11;background:#000;cursor:pointer;}'
            + '.ci-leader-ring{width:168px;height:168px;overflow:visible;}'
            + '.ci-leader-ring circle{fill:none;stroke:rgba(197,162,110,.22);stroke-width:1.2;}'
            + '.ci-leader-ring .ci-sweep{stroke:'+GOLD+';stroke-width:2;transform-origin:50px 50px;opacity:.9;}'
            + '.cinema-leader.ci-tick .ci-sweep{animation:ciSweep .82s linear;}'
            + '@keyframes ciSweep{from{transform:rotate(0)}to{transform:rotate(360deg)}}'
            + '.ci-count{position:absolute;font-family:Georgia,"Noto Serif SC",serif;font-size:92px;font-weight:700;'
            + 'color:'+GOLD+';text-shadow:0 0 30px rgba(197,162,110,.4);}'
            + '.cinema-leader.ci-tick .ci-count{animation:ciCount .82s ease;}'
            + '@keyframes ciCount{0%{opacity:0;transform:scale(1.5)}22%{opacity:1;transform:scale(1)}'
            + '78%{opacity:.95}100%{opacity:.5;transform:scale(.96)}}'
            + '.ci-leader-tip{position:absolute;bottom:12%;font-size:10px;letter-spacing:4px;color:rgba(255,255,255,.3);}'
            /* 片尾收束卡 */
            + '#cinema-root.is-ended .cinema-ctrl,#cinema-root.is-ended .cinema-prog,'
            + '#cinema-root.is-ended .cinema-hint{opacity:0;pointer-events:none;transition:opacity .4s;}'
            + '.cinema-ending{position:absolute;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;'
            + 'text-align:center;padding:7vh 8vw;background:radial-gradient(120% 90% at 50% 30%,rgba(20,14,6,.55),#000 75%);overflow-y:auto;}'
            + '.ce-inner{max-width:720px;}'
            + '.ce-eyebrow{font-size:11px;letter-spacing:7px;color:rgba(197,162,110,.8);text-transform:uppercase;}'
            + '.ce-title{font-family:Georgia,"Noto Serif SC",serif;color:#fff;font-weight:700;'
            + 'font-size:clamp(48px,11vw,128px);line-height:.95;letter-spacing:-3px;margin:22px 0 0;}'
            + '.ce-rule{width:min(360px,55vw);height:1px;background:linear-gradient(to right,transparent,'+GOLD+',transparent);margin:26px auto;}'
            + '.ce-poem{color:rgba(230,224,210,.8);font-size:clamp(14px,1.7vw,18px);line-height:1.9;font-family:Georgia,"Noto Serif SC",serif;}'
            + '.ce-poem b{color:'+GOLD+';font-weight:600;}'
            + '.ce-actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:34px;}'
            + '.ce-btn{padding:13px 26px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:transparent;'
            + 'color:#fff;font-size:13px;letter-spacing:2px;cursor:pointer;transition:.2s;}'
            + '.ce-btn:hover{border-color:'+GOLD+';color:'+GOLD+';}'
            + '.ce-primary{background:'+GOLD+';color:#000;border-color:'+GOLD+';font-weight:600;}'
            + '.ce-primary:hover{color:#000;filter:brightness(1.08);}'
            + '.ce-more-label{margin-top:40px;font-size:10px;letter-spacing:4px;color:rgba(255,255,255,.4);text-transform:uppercase;}'
            + '.ce-more{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:14px;}'
            + '.ce-jcard{text-align:left;padding:13px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.1);'
            + 'background:rgba(255,255,255,.02);cursor:pointer;transition:.2s;border-left:3px solid var(--c);}'
            + '.ce-jcard:hover{background:rgba(255,255,255,.06);border-color:var(--c);}'
            + '.ce-jcard b{display:block;color:#fff;font-size:14px;font-weight:600;}'
            + '.ce-jcard span{display:block;color:rgba(255,255,255,.45);font-size:11px;margin-top:2px;}'
            + '@media(max-width:640px){.ce-more{grid-template-columns:1fr}.ce-actions{flex-direction:column}'
            + '.ce-btn{width:100%}.cinema-ending{padding:8vh 6vw;align-items:flex-start}}'
            + '@media(max-width:640px){.cinema-lower{bottom:13vh;padding:0 6vw}.cinema-bar{height:5vh}'
            + '.cinema-meta{display:none}.cinema-hint{display:none}.cinema-top{top:5vh}}';
        var st = document.createElement('style');
        st.id = 'cinema-style';
        st.textContent = css;
        document.head.appendChild(st);
    }

    /* ---------- 构建容器（一次） ---------- */
    function buildRoot() {
        if (S.root) return S.root;
        injectCSS();
        var r = document.createElement('div');
        r.id = 'cinema-root';
        r.setAttribute('role', 'dialog');
        r.setAttribute('aria-modal', 'true');
        r.setAttribute('aria-label', '命运漫游 · 电影模式');
        r.innerHTML =
            '<div class="cinema-prog"><div class="cinema-prog-fill" id="cinema-prog-fill"></div></div>'
            + '<div class="cinema-stage" id="cinema-stage"></div>'
            + '<div class="cinema-bar top"></div><div class="cinema-bar bot"></div>'
            + '<div class="cinema-top"><div class="cinema-jtitle" id="cinema-jtitle"></div>'
            + '<div class="cinema-x" id="cinema-x" aria-label="退出">×</div></div>'
            + '<div class="cinema-hint l">← 上一幕</div><div class="cinema-hint r">下一幕 →</div>'
            + '<div class="cinema-ctrl">'
            + '<button class="cinema-btn" id="cinema-prev" aria-label="上一幕">‹</button>'
            + '<button class="cinema-btn play" id="cinema-play" aria-label="播放/暂停">▶</button>'
            + '<button class="cinema-btn" id="cinema-next" aria-label="下一幕">›</button>'
            + '<div class="cinema-dots" id="cinema-dots"></div>'
            + '<button class="cinema-btn" id="cinema-mute" aria-label="声音">🔇</button>'
            + '<div class="cinema-meta" id="cinema-meta"></div>'
            + '</div>';
        document.body.appendChild(r);
        S.root = r;

        r.querySelector('#cinema-x').addEventListener('click', close);
        r.querySelector('#cinema-prev').addEventListener('click', function () { prev(); });
        r.querySelector('#cinema-next').addEventListener('click', function () { next(true); });
        r.querySelector('#cinema-play').addEventListener('click', toggle);
        r.querySelector('#cinema-mute').addEventListener('click', toggleMute);
        return r;
    }

    /* ---------- 片头标题卡 ---------- */
    function renderIntroTitle(card) {
        var j = S.journey; if (!j) return;
        card.innerHTML =
            '<div class="ci-eyebrow">命运漫游 · ' + (j.subtitle || '') + '</div>'
            + '<h1 class="ci-title">' + (j.title || '') + '</h1>'
            + '<div class="ci-rule"></div>'
            + '<div class="ci-sub">' + (j.duration || '') + (j.faction ? ('　·　' + j.faction) : '') + '</div>'
            + (j.summary ? '<p class="ci-summary">' + j.summary + '</p>' : '')
            + '<div class="ci-go">▶　点击开始放映 · 空格</div>';
    }

    // 仪式开场：配乐淡入（用户点击进入，处于用户激活态，可启动音频）
    function startIntroScore() {
        var au = window.sanguo_audio;
        if (!au) return;
        try {
            au.enable();          // masterGain 0→0.5 渐入，即"淡入"
            au.setMode('quiet');  // 古筝 + 风声，肃穆开场
            S.audioOn = true;
            S.muted = false;      // 进入有声体验
        } catch (e) {}
    }

    // 黑场倒数 3·2·1（电影引导片头）
    function runCountdown(card, done) {
        var countEl = card.querySelector('#ci-count');
        var leader = card.querySelector('#cinema-leader');
        var n = 3;
        function step() {
            if (!S.intro) return;            // 已被点击跳过
            if (!countEl || !leader || !leader.isConnected) return;   // 防御：卡片已被替换
            if (n <= 0) {
                if (leader) {
                    leader.style.transition = 'opacity .5s';
                    leader.style.opacity = '0';
                    setTimeout(function () { if (leader) leader.style.display = 'none'; }, 500);
                }
                done && done();
                return;
            }
            countEl.textContent = n;
            leader.classList.remove('ci-tick'); void leader.offsetWidth; leader.classList.add('ci-tick');
            n--;
            S.countTimer = setTimeout(step, 820);
        }
        step();
    }

    function showTitleCard() {
        var j = S.journey; if (!j) return;
        S.intro = true;
        if (S.root) S.root.classList.add('is-intro');
        var stage = stageEl();
        stage.innerHTML = '';
        var card = document.createElement('div');
        card.className = 'cinema-intro';
        card.addEventListener('click', beginPlayback);
        stage.appendChild(card);

        if (reduceMotion) {
            renderIntroTitle(card);
            clearTimeout(S.introTimer);
            S.introTimer = setTimeout(beginPlayback, 5200);
            return;
        }

        // 倒数引导层
        card.innerHTML =
            '<div class="cinema-leader" id="cinema-leader" aria-hidden="true">'
            + '<svg viewBox="0 0 100 100" class="ci-leader-ring">'
            + '<circle cx="50" cy="50" r="46"></circle>'
            + '<line class="ci-sweep" x1="50" y1="50" x2="50" y2="6"></line></svg>'
            + '<div class="ci-count" id="ci-count">3</div>'
            + '<div class="ci-leader-tip">点击跳过</div>'
            + '</div>';

        startIntroScore();              // 配乐淡入
        runCountdown(card, function () {
            renderIntroTitle(card);     // 倒数完 → 揭示标题（ci-* 动画此刻新鲜触发）
            clearTimeout(S.introTimer);
            S.introTimer = setTimeout(beginPlayback, 4400);
        });
    }

    function beginPlayback() {
        if (!S.intro) return;
        S.intro = false;
        clearTimeout(S.introTimer);
        clearTimeout(S.countTimer);
        if (S.root) S.root.classList.remove('is-intro');
        var card = stageEl().querySelector('.cinema-intro');
        if (card) { card.style.transition = 'opacity .5s'; card.style.opacity = '0'; setTimeout(function () { card.remove(); }, 500); }
        S.playing = !reduceMotion;
        renderStep();
    }

    /* ---------- 渲染单幕 ---------- */
    function stageEl() { return document.getElementById('cinema-stage'); }

    function renderStep() {
        var j = S.journey; if (!j) return;
        var step = j.steps[S.idx]; if (!step) return;
        var stage = stageEl();

        // 淡出旧层
        var old = stage.querySelector('.cinema-layer.is-live');
        if (old) { old.classList.remove('is-live'); setTimeout(function () { old.remove(); }, 650); }

        var layer = document.createElement('div');
        layer.className = 'cinema-layer';

        var accent = factionColor(j.faction);
        S.video = null;
        S.stepDur = STEP_DURATION;
        var sc = null;
        var wide = null;

        if (step.type === 'battle') {
            var b = battleOf(step);
            var src = b.p && b.p.src;
            var inner = '<div class="cinema-scrim"></div>';
            if (src) {
                inner = '<video class="cinema-video" playsinline preload="auto" ' + (S.muted ? 'muted' : '') + '>'
                    + '<source src="' + src + '" type="video/mp4"></video>' + inner;
            } else if (b.group) {
                inner = '<div class="cinema-bg" style="background:linear-gradient(135deg,#1a1410,#000)"></div>' + inner;
            }
            layer.innerHTML = inner + lowerThird({
                eyebrow: '战役影院 · ' + (b.group ? (b.group.year + ' · ' + b.group.place) : '多视角战争'),
                title: step.title || (b.p && b.p.title) || (b.group && b.group.name) || '',
                caption: step.caption || (b.group && b.group.directorNote) || (b.group && b.group.summary) || '',
                accent: accent
            });
        } else if (step.type === 'dossier') {
            var d = dossier(step.id);
            var pic = portrait(step.id);
            var quote = d.quote ? ('「' + d.quote.replace(/^[「『]|[」』。]+$/g, '') + '」') : '';
            var pos = portraitPos();
            var filt = portraitFilter();
            layer.innerHTML =
                '<div class="cinema-bg ' + (reduceMotion ? '' : 'kenburns') + '">'
                + '<picture><source type="image/webp" srcset="' + pic.webp + '">'
                + '<img class="cinema-portrait" src="' + pic.jpg + '" alt="" decoding="async"'
                + ' style="object-position:' + pos + ';filter:' + filt + '"></picture></div>'
                + '<div class="cinema-scrim"></div>'
                + lowerThird({
                    eyebrow: '命运档案 · ' + (d.faction || '') + (d.years ? (' · ' + d.years) : ''),
                    title: d.name || step.title || '',
                    sub: d.title || '',
                    quote: quote,
                    caption: step.caption || '',
                    accent: accent
                });
        } else { // timeline
            var year = (step.title || '').match(/\d{3,4}/);
            sc = sceneOf(step);
            wide = sceneStyle();
            var bgInner = '';
            if (sc && sc.mp4 && !reduceMotion) {
                bgInner = '<video class="cinema-video cinema-scene-vid" playsinline preload="auto" muted loop '
                    + 'poster="' + sc.jpg + '" '
                    + 'style="object-position:' + (sc.objectPosition || wide.objectPosition) + ';filter:' + wide.filter + '">'
                    + '<source src="' + sc.mp4 + '" type="video/mp4"></video>';
            } else if (sc && sc.jpg) {
                var kb = reduceMotion ? '' : ' kenburns';
                var origin = sc.focal ? (' style="transform-origin:50% ' + Math.round(sc.focal * 100) + '%"') : '';
                bgInner = '<div class="cinema-bg' + kb + '"' + origin + '>'
                    + '<img class="cinema-scene" src="' + sc.jpg + '" alt="" decoding="async"'
                    + ' style="object-position:' + (sc.objectPosition || wide.objectPosition) + ';filter:' + wide.filter + '">'
                    + '</div>';
            } else {
                bgInner = '<div class="cinema-bg" style="background:radial-gradient(120% 90% at 50% 20%,rgba(40,30,18,.6),#000)"></div>';
            }
            layer.innerHTML = bgInner
                + '<div class="cinema-grain"></div>'
                + '<div class="cinema-scrim"></div>'
                + lowerThird({
                    bigYear: year ? year[0] : '',
                    eyebrow: '命运时间线 · 184—280 AD',
                    title: step.title || '',
                    caption: step.caption || '',
                    accent: accent
                });
        }

        stage.appendChild(layer);
        // 触发过渡
        requestAnimationFrame(function () { requestAnimationFrame(function () { layer.classList.add('is-live'); }); });

        // 场景视频加载失败 → 回退 Ken Burns 静帧
        var sceneVid = layer.querySelector('.cinema-scene-vid');
        if (sceneVid && sc && sc.jpg) {
            sceneVid.addEventListener('error', function () {
                var kb = reduceMotion ? '' : ' kenburns';
                var fb = document.createElement('div');
                fb.className = 'cinema-bg' + kb;
                if (sc.focal) fb.style.transformOrigin = '50% ' + Math.round(sc.focal * 100) + '%';
                fb.innerHTML = '<img class="cinema-scene" src="' + sc.jpg + '" alt="" decoding="async"'
                    + ' style="object-position:' + (sc.objectPosition || wide.objectPosition) + ';filter:' + wide.filter + '">';
                sceneVid.replaceWith(fb);
                S.video = null;
            }, { once: true });
        }

        // 视频处理
        var v = layer.querySelector('video');
        if (v) {
            S.video = v;
            var isLoopScene = v.classList.contains('cinema-scene-vid');
            var synth = !isLoopScene && step.type === 'battle' && stepUsesSynthBattleAudio();
            v.muted = isLoopScene ? true : (S.muted || synth);
            v.loop = isLoopScene || v.loop;
            v.play().catch(function () {});
            if (!isLoopScene) applyAudioBed();
            if (!isLoopScene) v.addEventListener('ended', function () { if (S.playing) next(true); });
        }

        updateChrome();
        startProgress();
    }

    function lowerThird(o) {
        var h = '<div class="cinema-lower">';
        if (o.bigYear) h += '<div class="cinema-year cinema-anim">' + o.bigYear + '</div>';
        if (o.eyebrow) h += '<div class="cinema-eyebrow cinema-anim">' + o.eyebrow + '</div>';
        if (o.title) h += '<h2 class="cinema-title cinema-anim d1">' + o.title + '</h2>';
        if (o.sub) h += '<div class="cinema-sub cinema-anim d1">' + o.sub + '</div>';
        if (o.quote) h += '<div class="cinema-quote cinema-anim d2">' + o.quote + '</div>';
        if (o.caption) h += '<div class="cinema-caption cinema-anim d2">' + o.caption + '</div>';
        h += '</div>';
        return h;
    }

    /* ---------- 进度 / 自动推进 ---------- */
    function startProgress() {
        cancelAnimationFrame(S.raf);
        S.stepStart = performance.now();
        var fill = document.getElementById('cinema-prog-fill');
        function tick(now) {
            var pct;
            if (S.video && S.video.duration && isFinite(S.video.duration)) {
                pct = S.video.currentTime / S.video.duration;
            } else {
                pct = (now - S.stepStart) / S.stepDur;
            }
            pct = Math.max(0, Math.min(1, pct));
            if (fill) fill.style.width = (pct * 100).toFixed(1) + '%';

            if (S.playing && !reduceMotion) {
                var capped = S.video ? (now - S.stepStart > BATTLE_CAP) : (pct >= 1);
                if (!S.video && pct >= 1) { next(true); return; }
                if (S.video && capped) { next(true); return; }
            }
            S.raf = requestAnimationFrame(tick);
        }
        S.raf = requestAnimationFrame(tick);
    }

    function updateChrome() {
        var j = S.journey; if (!j) return;
        var jt = document.getElementById('cinema-jtitle');
        if (jt) jt.innerHTML = '命运漫游 · <b>' + (j.title || '') + '</b>　' + (j.subtitle || '');
        var meta = document.getElementById('cinema-meta');
        if (meta) meta.textContent = (S.idx + 1) + ' / ' + j.steps.length;
        var play = document.getElementById('cinema-play');
        if (play) play.textContent = S.playing ? '❚❚' : '▶';
        var mute = document.getElementById('cinema-mute');
        if (mute) mute.textContent = S.muted ? '🔇' : '🔊';
        // dots
        var dots = document.getElementById('cinema-dots');
        if (dots) {
            dots.innerHTML = '';
            for (var i = 0; i < j.steps.length; i++) {
                var dot = document.createElement('span');
                dot.className = 'cinema-dot' + (i < S.idx ? ' done' : '') + (i === S.idx ? ' live' : '');
                (function (ix) { dot.addEventListener('click', function () { go(ix); }); })(i);
                dots.appendChild(dot);
            }
        }
    }

    /* ---------- 导航 ---------- */
    function go(i) {
        if (!S.journey) return;
        S.idx = Math.max(0, Math.min(S.journey.steps.length - 1, i));
        renderStep();
    }
    function next(auto) {
        if (!S.journey) return;
        if (S.idx >= S.journey.steps.length - 1) {
            showEndingCard();
            return;
        }
        S.idx++; renderStep();
    }
    function prev() { if (S.idx > 0) { S.idx--; renderStep(); } }

    function play() { S.playing = true; if (S.video) S.video.play().catch(function () {}); updateChrome(); startProgress(); }
    function pause() { S.playing = false; if (S.video) S.video.pause(); updateChrome(); }
    function toggle() { S.playing ? pause() : play(); }

    function toggleMute() {
        S.muted = !S.muted;
        if (S.video) {
            var synth = stepUsesSynthBattleAudio();
            S.video.muted = S.muted || synth;
            if (!S.muted) S.video.play().catch(function () {});
        }
        applyAudioBed();
        updateChrome();
    }

    /* 古筝/风声配乐床：解除静音时随幕切换氛围 */
    function stepUsesSynthBattleAudio() {
        var step = S.journey && S.journey.steps[S.idx];
        if (!step || step.type !== 'battle') return false;
        var b = battleOf(step);
        var src = b.p && b.p.src;
        return !src || /-cinema\.mp4/i.test(src);
    }

    function applyAudioBed() {
        var au = window.sanguo_audio;
        if (!au) return;
        if (S.muted) {
            if (S.audioOn) { try { au.disable(); } catch (e) {} S.audioOn = false; }
            return;
        }
        var step = S.journey && S.journey.steps[S.idx];
        var isBattle = step && step.type === 'battle';
        var synth = stepUsesSynthBattleAudio();
        if (isBattle && !synth) {
            if (S.audioOn) { try { au.disable(); } catch (e) {} S.audioOn = false; }
            return;
        }
        if (!S.audioOn) { try { au.enable(); } catch (e) {} S.audioOn = true; }
        try { au.setMode(isBattle ? 'battle' : 'quiet'); } catch (e) {}
    }

    /* ---------- 片尾「三分归一」收束卡 ---------- */
    function showEndingCard() {
        if (S.ended) return;
        S.ended = true;
        pause();
        cancelAnimationFrame(S.raf);
        if (S.video) { try { S.video.pause(); } catch (e) {} }
        if (S.audioOn) { try { window.sanguo_audio.setMode('quiet'); } catch (e) {} }
        if (S.root) S.root.classList.add('is-ended');

        var j = S.journey;
        var others = (window.CURATED_JOURNEYS || []).filter(function (x) { return x.id !== j.id; }).slice(0, 4);
        var stage = stageEl();
        var card = document.createElement('div');
        card.className = 'cinema-ending';
        card.innerHTML =
            '<div class="ce-inner">'
            + '<div class="ce-eyebrow cinema-anim">本卷终 · 184 — 280 AD</div>'
            + '<h2 class="ce-title cinema-anim d1">三分归一</h2>'
            + '<div class="ce-rule cinema-anim d1"></div>'
            + '<p class="ce-poem cinema-anim d2">天下大势，分久必合，合久必分。<br>'
            + '你刚走过 <b>' + (j.title || '') + '</b> 的 ' + j.steps.length + ' 幕命运——'
            + '英雄已远，长河奔流不息。</p>'
            + '<div class="ce-actions cinema-anim d2">'
            + '<button class="ce-btn ce-primary" data-ce="replay">↺ 重看本片</button>'
            + '<button class="ce-btn" data-ce="exit">完成 · 返回档案馆</button>'
            + '</div>'
            + (others.length
                ? '<div class="ce-more-label cinema-anim d3">续看其他命运线</div>'
                + '<div class="ce-more cinema-anim d3">'
                + others.map(function (o) {
                    return '<button class="ce-jcard" data-ce-journey="' + o.id + '" style="--c:' + (o.color || '#C5A26E') + '">'
                        + '<b>' + (o.title || '') + '</b><span>' + (o.subtitle || '') + '</span></button>';
                }).join('')
                + '</div>'
                : '')
            + '</div>';
        stage.appendChild(card);
        updateChrome();

        card.querySelector('[data-ce="replay"]').addEventListener('click', function () {
            card.remove();
            if (S.root) S.root.classList.remove('is-ended');
            S.ended = false; S.idx = 0; S.playing = !reduceMotion;
            renderStep();
        });
        card.querySelector('[data-ce="exit"]').addEventListener('click', close);
        card.querySelectorAll('[data-ce-journey]').forEach(function (b) {
            b.addEventListener('click', function () {
                card.remove();
                if (S.root) S.root.classList.remove('is-ended');
                S.ended = false;
                open(b.getAttribute('data-ce-journey'));
            });
        });
    }

    /* ---------- 键盘 ---------- */
    function onKey(e) {
        if (!S.open) return;
        if (e.key === 'Escape') { close(); return; }
        if (S.intro) {
            if (e.key === ' ' || e.code === 'Space' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); beginPlayback(); }
            return;
        }
        if (S.ended) {
            // 收束卡：← 可回看上一幕，其余忽略（Esc 已处理）
            if (e.key === 'ArrowLeft') {
                var card = stageEl().querySelector('.cinema-ending');
                if (card) card.remove();
                if (S.root) S.root.classList.remove('is-ended');
                S.ended = false; prev();
            }
            return;
        }
        if (e.key === 'ArrowRight') { next(true); }
        else if (e.key === 'ArrowLeft') { prev(); }
        else if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); toggle(); }
        else if (e.key.toLowerCase() === 'm') { toggleMute(); }
    }

    /* ---------- 打开 / 关闭 ---------- */
    function open(journeyId, opts) {
        opts = opts || {};
        var j = (window.CURATED_JOURNEYS || []).find(function (x) { return x.id === journeyId; });
        if (!j) { j = (window.CURATED_JOURNEYS || [])[0]; }
        if (!j) { if (window.showToast) showToast('暂无可播放的漫游'); return; }

        buildRoot();
        S.journey = j;
        S.idx = opts.step || 0;
        S.muted = true;
        S.open = true;
        S.ended = false;
        S.playing = !reduceMotion;
        if (S.root) S.root.classList.remove('is-ended');

        document.body.style.overflow = 'hidden';
        S.root.classList.add('is-open');
        document.addEventListener('keydown', onKey);

        if (reduceMotion || opts.skipIntro || opts.step) {
            S.intro = false;
            S.root.classList.remove('is-intro');
            renderStep();
        } else {
            showTitleCard();
        }

        try { if (history.replaceState) history.replaceState(null, '', '#/cinema/' + j.id); } catch (e) {}
    }

    function close() {
        S.open = false; S.playing = false; S.intro = false; S.ended = false;
        if (S.root) S.root.classList.remove('is-ended');
        clearTimeout(S.introTimer);
        clearTimeout(S.countTimer);
        if (S.audioOn) { try { window.sanguo_audio.disable(); } catch (e) {} S.audioOn = false; }
        cancelAnimationFrame(S.raf);
        if (S.video) { try { S.video.pause(); S.video.removeAttribute('src'); S.video.load(); } catch (e) {} }
        S.video = null;
        if (S.root) {
            S.root.classList.remove('is-open');
            var stage = stageEl();
            // 仅在仍处关闭态时清空，避免 550ms 内重新打开被这条延迟清空误伤
            setTimeout(function () { if (stage && !S.open) stage.innerHTML = ''; }, 550);
        }
        document.body.style.overflow = '';
        document.removeEventListener('keydown', onKey);
        if (location.hash.indexOf('#/cinema/') === 0) {
            try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
        }
    }

    window.SANGUO_CINEMA = { open: open, close: close, isOpen: function () { return S.open; } };

    /* ---------- 接管入口（Hero 主 CTA + 策展卡片） ---------- */
    function wireEntries() {
        // 1) Hero 主按钮：startDefaultJourney → 电影模式（旗舰线）
        var FLAGSHIP = 'shu-yi';
        window.startDefaultJourney = function () { open(FLAGSHIP); };

        // 2) 策展卡片点击 → 电影模式（捕获阶段拦截，阻止旧底部播放器）
        document.addEventListener('click', function (e) {
            var card = e.target.closest && e.target.closest('[data-journey]');
            if (!card) return;
            e.preventDefault();
            e.stopPropagation();
            open(card.getAttribute('data-journey'));
        }, true);

        // 3) 深链 #/cinema/<id>
        if (location.hash.indexOf('#/cinema/') === 0) {
            var id = location.hash.replace('#/cinema/', '');
            setTimeout(function () { open(id); }, 300);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', wireEntries);
    } else {
        wireEntries();
    }
})();

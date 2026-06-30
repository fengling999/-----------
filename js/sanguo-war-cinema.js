// 三国演义 · 战役影院 · IMAX 战争剧场（导演级全屏体验）
(function () {
    'use strict';

    const GOLD = '#C5A26E';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const S = {
        open: false,
        group: null,
        perspectiveIdx: 0,
        muted: true,
        playing: true,
        raf: 0,
        root: null,
        video: null,
    };

    function groups() { return window.BATTLE_GROUPS || []; }

    function featured() {
        return groups().filter(g => (g.perspectives || []).length > 0)
            .sort((a, b) => parseInt(a.year, 10) - parseInt(b.year, 10));
    }

    function archive() {
        return groups().filter(g => g.status === 'archive' || !(g.perspectives || []).length)
            .sort((a, b) => parseInt(a.year, 10) - parseInt(b.year, 10));
    }

    function poster(g) {
        return g.previewPoster || 'assets/scenes/hero-keyart.jpg';
    }

    function findGroupBySrc(src) {
        const bare = src.split('?')[0];
        return groups().find(g => (g.perspectives || []).some(p => p.src === bare || p.src === src));
    }

    function versionedSrc(src) {
        if (!src || src.includes('?v=')) return src;
        const v = window.BATTLE_VIDEO_VERSION;
        return v ? `${src}?v=${v}` : src;
    }

    /* ── IMAX 播放器 ── */
    function injectCSS() {
        if (document.getElementById('war-cinema-style')) return;
        const st = document.createElement('style');
        st.id = 'war-cinema-style';
        st.textContent = `
.war-imax-root{position:fixed;inset:0;z-index:130;background:#000;opacity:0;visibility:hidden;
transition:opacity .45s cubic-bezier(.23,1,.32,1);font-family:"Noto Sans SC",system-ui,sans-serif}
.war-imax-root.is-open{opacity:1;visibility:visible}
.war-imax-bar{position:absolute;left:0;right:0;height:7vh;background:#000;z-index:4;pointer-events:none}
.war-imax-bar.top{top:0}.war-imax-bar.bot{bottom:0}
.war-imax-stage{position:absolute;inset:0;overflow:hidden}
.war-imax-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;
filter:contrast(1.05) saturate(1.08) brightness(.96);background:#000;transition:opacity .55s ease}
.war-imax-video.is-fade{opacity:0}
.war-imax-grain{position:absolute;inset:0;z-index:2;opacity:.28;pointer-events:none;mix-blend-mode:overlay;
background-image:radial-gradient(#fff .6px,transparent 1px);background-size:4px 4px}
.war-imax-vignette{position:absolute;inset:0;z-index:2;pointer-events:none;
background:radial-gradient(ellipse 85% 75% at 50% 45%,transparent 40%,rgba(0,0,0,.55) 100%)}
.war-imax-scrim{position:absolute;inset:0;z-index:3;pointer-events:none;
background:linear-gradient(to top,rgba(0,0,0,.88) 0%,rgba(0,0,0,.25) 38%,rgba(0,0,0,.35) 100%)}
.war-imax-prog{position:absolute;top:0;left:0;right:0;height:3px;z-index:6;background:rgba(255,255,255,.08)}
.war-imax-prog-fill{height:100%;width:0;background:${GOLD};box-shadow:0 0 14px ${GOLD}}
.war-imax-top{position:absolute;top:7vh;left:0;right:0;z-index:5;display:flex;justify-content:space-between;
align-items:flex-start;padding:20px 28px}
.war-imax-rec{font-size:10px;letter-spacing:4px;color:rgba(220,80,60,.85);display:flex;align-items:center;gap:8px}
.war-imax-rec::before{content:'';width:7px;height:7px;border-radius:50%;background:#dc503c;
animation:warRecPulse 1.4s ease infinite}
@keyframes warRecPulse{0%,100%{opacity:1}50%{opacity:.35}}
.war-imax-x{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.18);
background:rgba(0,0,0,.4);color:rgba(255,255,255,.65);font-size:28px;cursor:pointer;
display:flex;align-items:center;justify-content:center;transition:.2s}
.war-imax-x:hover{color:#fff;border-color:${GOLD}}
.war-imax-lower{position:absolute;left:0;right:0;bottom:11vh;z-index:5;padding:0 8vw;max-width:960px}
.war-imax-eyebrow{font-size:11px;letter-spacing:5px;color:rgba(197,162,110,.85);margin-bottom:12px}
.war-imax-title{font-family:Georgia,"Noto Serif SC",serif;color:#fff;font-weight:700;
font-size:clamp(28px,5vw,56px);line-height:.95;letter-spacing:-1.5px;margin:0}
.war-imax-meta{color:rgba(230,224,210,.75);font-size:clamp(13px,1.4vw,16px);margin-top:12px;line-height:1.65;max-width:640px}
.war-imax-director{font-family:Georgia,serif;color:rgba(197,162,110,.9);font-size:clamp(15px,1.8vw,20px);
font-style:italic;margin-top:16px;max-width:580px;line-height:1.5}
.war-imax-perspectives{position:absolute;bottom:calc(7vh + 72px);left:50%;transform:translateX(-50%);
z-index:6;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:min(92vw,720px);padding:0 12px}
.war-imax-chip{padding:8px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.2);
background:rgba(0,0,0,.45);color:rgba(255,255,255,.7);font-size:11px;letter-spacing:1.5px;cursor:pointer;
backdrop-filter:blur(12px);transition:.25s}
.war-imax-chip:hover{border-color:rgba(197,162,110,.5);color:#e8dcc8}
.war-imax-chip.active{background:${GOLD};border-color:${GOLD};color:#0a0a0a;font-weight:600;
box-shadow:0 4px 20px -4px rgba(197,162,110,.55)}
.war-imax-ctrl{position:absolute;bottom:calc(7vh + 16px);left:50%;transform:translateX(-50%);z-index:6;
display:flex;align-items:center;gap:12px}
.war-imax-btn{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.2);
background:rgba(0,0,0,.5);color:#fff;font-size:17px;cursor:pointer;display:flex;align-items:center;
justify-content:center;transition:.2s;backdrop-filter:blur(10px)}
.war-imax-btn:hover{border-color:${GOLD};color:${GOLD}}
.war-imax-btn.play{width:56px;height:56px;border-color:${GOLD};color:${GOLD};font-size:20px}
.war-imax-hint{position:absolute;bottom:calc(7vh + 4px);left:50%;transform:translateX(-50%);
z-index:5;font-size:10px;letter-spacing:3px;color:rgba(255,255,255,.28);white-space:nowrap}
@media(max-width:640px){.war-imax-bar{height:5vh}.war-imax-lower{bottom:13vh;padding:0 5vw}
.war-imax-perspectives{bottom:calc(5vh + 64px)}.war-imax-ctrl{bottom:calc(5vh + 12px)}}
`;
        document.head.appendChild(st);
    }

    function buildRoot() {
        if (S.root) return S.root;
        injectCSS();
        const r = document.createElement('div');
        r.id = 'war-imax-root';
        r.className = 'war-imax-root';
        r.setAttribute('role', 'dialog');
        r.setAttribute('aria-modal', 'true');
        r.setAttribute('aria-label', 'IMAX 战役影院');
        r.innerHTML = `
<div class="war-imax-prog"><div class="war-imax-prog-fill" id="war-imax-prog"></div></div>
<div class="war-imax-bar top"></div><div class="war-imax-bar bot"></div>
<div class="war-imax-stage">
  <video class="war-imax-video" id="war-imax-video" playsinline webkit-playsinline preload="auto"></video>
  <div class="war-imax-grain"></div>
  <div class="war-imax-vignette"></div>
  <div class="war-imax-scrim"></div>
  <div class="war-imax-lower" id="war-imax-lower"></div>
</div>
<div class="war-imax-top">
  <div class="war-imax-rec">DIRECTOR'S CUT</div>
  <button type="button" class="war-imax-x" id="war-imax-close" aria-label="关闭">×</button>
</div>
<div class="war-imax-perspectives" id="war-imax-perspectives"></div>
<div class="war-imax-ctrl">
  <button type="button" class="war-imax-btn play" id="war-imax-play" aria-label="播放/暂停">▶</button>
  <button type="button" class="war-imax-btn" id="war-imax-mute" aria-label="声音">🔇</button>
</div>
<div class="war-imax-hint">ESC 退出 · 空格 暂停 · M 声音 · ← → 切换视角</div>`;
        document.body.appendChild(r);
        S.root = r;
        S.video = r.querySelector('#war-imax-video');

        r.querySelector('#war-imax-close').addEventListener('click', close);
        r.querySelector('#war-imax-play').addEventListener('click', togglePlay);
        r.querySelector('#war-imax-mute').addEventListener('click', toggleMute);
        r.addEventListener('click', e => { if (e.target === r) close(); });
        S.video.addEventListener('ended', () => {
            if (S.group && S.perspectiveIdx < (S.group.perspectives.length - 1)) {
                switchPerspective(S.perspectiveIdx + 1, true);
            } else {
                S.playing = false;
                updatePlayBtn();
            }
        });
        return r;
    }

    function updateLower(group, persp) {
        const el = document.getElementById('war-imax-lower');
        if (!el) return;
        el.innerHTML = `
<div class="war-imax-eyebrow">战役影院 · ${group.year} · ${group.place} · ${group.tag || ''}</div>
<h2 class="war-imax-title">${persp.title || group.name}</h2>
<p class="war-imax-meta">${group.summary || ''}</p>
${group.directorNote ? `<p class="war-imax-director">「${group.directorNote}」</p>` : ''}`;
    }

    function renderPerspectiveChips() {
        const host = document.getElementById('war-imax-perspectives');
        if (!host || !S.group) return;
        host.innerHTML = (S.group.perspectives || []).map((p, i) =>
            `<button type="button" class="war-imax-chip${i === S.perspectiveIdx ? ' active' : ''}" data-ix="${i}">${p.label}</button>`
        ).join('');
        host.querySelectorAll('.war-imax-chip').forEach(btn => {
            btn.addEventListener('click', () => switchPerspective(parseInt(btn.dataset.ix, 10), false));
        });
    }

    function switchPerspective(ix, auto) {
        if (!S.group || !S.group.perspectives[ix]) return;
        S.perspectiveIdx = ix;
        const p = S.group.perspectives[ix];
        const v = S.video;
        if (!v) return;

        const swap = () => {
            const src = versionedSrc(p.src);
            v.pause();
            v.removeAttribute('src');
            v.load();
            v.src = src;
            v.load();
            const tryPlay = () => {
                if (!S.playing) return;
                v.play().catch(() => {
                    if (window.showToast) window.showToast('影像加载中，请稍候再点播放');
                });
            };
            const onReady = () => {
                v.removeEventListener('loadeddata', onReady);
                v.removeEventListener('canplay', onReady);
                v.removeEventListener('error', onErr);
                if (!v.videoWidth) {
                    if (window.showToast) window.showToast('战役画面解码失败，请 Ctrl+F5 强刷清除缓存');
                    return;
                }
                tryPlay();
            };
            const onErr = () => {
                v.removeEventListener('loadeddata', onReady);
                v.removeEventListener('canplay', onReady);
                v.removeEventListener('error', onErr);
                if (window.showToast) window.showToast('战役影像加载失败，请 Ctrl+F5 刷新后重试');
            };
            v.addEventListener('loadeddata', onReady, { once: true });
            v.addEventListener('canplay', onReady, { once: true });
            v.addEventListener('error', onErr, { once: true });
            if (v.readyState >= 2) tryPlay();
            updateLower(S.group, p);
            renderPerspectiveChips();
            applyAudioState();
            startProgress();
        };

        if (reduceMotion || auto) {
            swap();
            return;
        }
        v.classList.add('is-fade');
        setTimeout(() => { swap(); v.classList.remove('is-fade'); }, 380);
    }

    function updatePlayBtn() {
        const btn = document.getElementById('war-imax-play');
        if (btn) btn.textContent = S.playing ? '❚❚' : '▶';
    }

    function togglePlay() {
        S.playing = !S.playing;
        if (S.video) {
            if (S.playing) S.video.play().catch(() => {});
            else S.video.pause();
        }
        updatePlayBtn();
    }

    function usesSynthAudio(src) {
        return !src || /-cinema\.mp4/i.test(src.split('?')[0]);
    }

    function applyAudioState() {
        const src = S.group?.perspectives?.[S.perspectiveIdx]?.src || '';
        const synth = usesSynthAudio(src);
        if (S.video) {
            S.video.muted = S.muted || synth;
            if (!S.muted && !synth) S.video.play().catch(() => {});
        }
        const btn = document.getElementById('war-imax-mute');
        if (btn) btn.textContent = S.muted ? '🔇' : '🔊';
        const au = window.sanguo_audio;
        if (!au) return;
        if (S.muted) {
            try { au.disable(); } catch (e) {}
            return;
        }
        if (synth) {
            try { au.enable(); au.setMode('battle'); } catch (e) {}
        } else {
            try { au.disable(); } catch (e) {}
        }
    }

    function toggleMute() {
        S.muted = !S.muted;
        applyAudioState();
    }

    function startProgress() {
        cancelAnimationFrame(S.raf);
        const fill = document.getElementById('war-imax-prog');
        function tick() {
            if (fill && S.video && S.video.duration && isFinite(S.video.duration)) {
                fill.style.width = ((S.video.currentTime / S.video.duration) * 100).toFixed(1) + '%';
            }
            S.raf = requestAnimationFrame(tick);
        }
        S.raf = requestAnimationFrame(tick);
    }

    function onKey(e) {
        if (!S.open) return;
        if (e.key === 'Escape') { close(); return; }
        if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); togglePlay(); return; }
        if (e.key === 'ArrowRight' && S.group) {
            const n = Math.min(S.perspectiveIdx + 1, S.group.perspectives.length - 1);
            if (n !== S.perspectiveIdx) switchPerspective(n, false);
        }
        if (e.key === 'ArrowLeft' && S.group) {
            const n = Math.max(S.perspectiveIdx - 1, 0);
            if (n !== S.perspectiveIdx) switchPerspective(n, false);
        }
        if (e.key.toLowerCase() === 'm') toggleMute();
    }

    function open(src, title, opts) {
        opts = opts || {};
        if (!src) {
            if (window.showToast) showToast('战役影像筹备中，可先查阅时间线与人物档案');
            return;
        }
        document.getElementById('battle-video-modal')?.remove();

        buildRoot();
        let group = opts.group || findGroupBySrc(src);
        if (!group) {
            group = { name: title, year: '', place: '', tag: '', summary: '', perspectives: [{ label: '主视角', src, title }] };
        }
        let pIdx = opts.perspectiveIdx || 0;
        const pMatch = (group.perspectives || []).findIndex(p => p.src === src);
        if (pMatch >= 0) pIdx = pMatch;

        S.group = group;
        S.perspectiveIdx = pIdx;
        S.open = true;
        S.playing = true;
        S.muted = true;

        document.body.style.overflow = 'hidden';
        S.root.setAttribute('tabindex', '-1');
        S.root.classList.add('is-open');
        document.addEventListener('keydown', onKey);

        switchPerspective(pIdx, true);
        updatePlayBtn();
        const muteBtn = document.getElementById('war-imax-mute');
        if (muteBtn) muteBtn.textContent = '🔇';
        S.root.focus();
    }

    function close() {
        S.open = false;
        S.playing = false;
        cancelAnimationFrame(S.raf);
        if (S.video) { S.video.pause(); S.video.removeAttribute('src'); S.video.load(); }
        if (S.root) S.root.classList.remove('is-open');
        document.body.style.overflow = '';
        document.removeEventListener('keydown', onKey);
        try { window.sanguo_audio?.disable?.(); } catch (e) {}
    }

    /* ── 战役区渲染 ── */
    function renderTimeline() {
        const rail = document.getElementById('war-cinema-timeline');
        if (!rail) return;
        const all = [...featured(), ...archive()];
        rail.innerHTML = all.map(g => {
            const live = (g.perspectives || []).length > 0;
            return `<button type="button" class="war-tl-node${live ? ' is-live' : ' is-archive'}" data-battle="${g.id}"
                style="--battle-color:${g.color}" title="${g.year} · ${g.name}">
                <span class="war-tl-year">${g.year}</span>
                <span class="war-tl-dot"></span>
                <span class="war-tl-name">${g.name.replace(/之战$/, '')}</span>
            </button>`;
        }).join('');
        rail.querySelectorAll('.war-tl-node.is-live').forEach(btn => {
            btn.addEventListener('click', () => {
                const g = groups().find(x => x.id === btn.dataset.battle);
                if (g?.perspectives?.[0]) open(g.perspectives[0].src, g.perspectives[0].title, { group: g });
                document.getElementById('battle-' + g.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        });
        rail.querySelectorAll('.war-tl-node.is-archive').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('battle-' + btn.dataset.battle)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        });
    }

    function renderBattleGroups() {
        const root = document.getElementById('battle-groups');
        if (!root) return;

        const feat = featured();
        const arch = archive();
        const countLabel = document.getElementById('battle-count-label');
        if (countLabel) countLabel.textContent = String(groups().length);

        const featHtml = feat.map(g => {
            const chips = (g.perspectives || []).map((p, i) =>
                `<button type="button" class="war-persp-chip" data-src="${p.src}" data-title="${p.title}" data-battle="${g.id}" data-ix="${i}">${p.label}</button>`
            ).join('');
            return `
<article class="war-imax-card" id="battle-${g.id}" data-battle="${g.id}" style="--battle-accent:${g.color}">
  <div class="war-imax-card-media">
    <video class="war-card-preview lazy-video" muted loop playsinline preload="none"
      poster="${poster(g)}" data-src="${g.preview}" aria-hidden="true"></video>
    <div class="war-imax-card-scrim"></div>
    <div class="war-imax-card-badge">${g.mood || g.tag}</div>
    <div class="war-imax-card-lens">${g.lens || 'IMAX · 多视角'}</div>
    <div class="war-imax-card-info">
      <div class="war-imax-card-year">${g.year} · ${g.place}</div>
      <h4 class="war-imax-card-title">${g.name}</h4>
      <p class="war-imax-card-summary">${g.summary}</p>
    </div>
    <button type="button" class="war-imax-play-btn" data-battle="${g.id}" aria-label="全屏放映 ${g.name}">
      <span class="war-play-icon"></span><span>全屏放映</span>
    </button>
  </div>
  <div class="war-imax-card-foot">
    <div class="war-persp-row">${chips}</div>
    <div class="war-card-links">
      ${(g.characters || []).slice(0, 2).map(cid => {
                const d = (window.DEMO_DOSSIERS || {})[cid];
                return d ? `<button type="button" class="war-link-chip" onclick="openDossier('${cid}')">${d.name}</button>` : '';
            }).join('')}
      ${g.timeline ? `<button type="button" class="war-link-chip" onclick="openTimelineEvent('${g.timeline}')">时间线</button>` : ''}
    </div>
  </div>
</article>`;
        }).join('');

        const archHtml = arch.length ? `
<div class="war-archive-section">
  <div class="war-archive-head">
    <span class="war-archive-label">文献战役库</span>
    <span class="war-archive-count">${arch.length} 场 · 影像筹备中</span>
  </div>
  <div class="war-archive-grid">${arch.map(g => `
    <div class="war-archive-card" id="battle-${g.id}" style="--battle-accent:${g.color}">
      <div class="war-archive-poster" style="background-image:url('${poster(g)}')"></div>
      <div class="war-archive-body">
        <div class="war-archive-year">${g.year} · ${g.place}</div>
        <div class="war-archive-title">${g.name}</div>
        <div class="war-archive-tag">${g.tag}</div>
        <p class="war-archive-summary">${g.summary}</p>
      </div>
    </div>`).join('')}
  </div>
</div>` : '';

        root.innerHTML = `
<div class="war-featured-head">
  <span class="war-featured-label">IMAX 战役单元</span>
  <span class="war-featured-count">${feat.length} 场 · ${feat.reduce((n, g) => n + (g.perspectives || []).length, 0)} 个导演视角</span>
</div>
<div class="war-imax-reel">${featHtml}</div>
${archHtml}`;

        root.querySelectorAll('.war-imax-play-btn').forEach(btn => {
            btn.addEventListener('click', e => {
                e.stopPropagation();
                const g = groups().find(x => x.id === btn.dataset.battle);
                if (g?.perspectives?.[0]) open(g.perspectives[0].src, g.perspectives[0].title, { group: g });
            });
        });

        root.querySelectorAll('.war-persp-chip').forEach(btn => {
            btn.addEventListener('click', e => {
                e.stopPropagation();
                const g = groups().find(x => x.id === btn.dataset.battle);
                open(btn.dataset.src, btn.dataset.title, { group: g, perspectiveIdx: parseInt(btn.dataset.ix, 10) });
            });
        });

        initCardPreviews(root);
        window.SANGUO_ASSETS?.observeLazyVideos?.(root);
        renderTimeline();
    }

    function initCardPreviews(scope) {
        if (reduceMotion) return;
        const io = 'IntersectionObserver' in window
            ? new IntersectionObserver(entries => {
                entries.forEach(en => {
                    const card = en.target;
                    const v = card.querySelector('.war-card-preview');
                    if (!v) return;
                    if (en.isIntersecting) {
                        window.SANGUO_ASSETS?.loadVideoSource?.(v);
                        v.play().catch(() => {});
                    } else {
                        v.pause();
                        v.currentTime = 0;
                    }
                });
            }, { threshold: 0.35 })
            : null;

        scope.querySelectorAll('.war-imax-card').forEach(card => {
            if (io) {
                io.observe(card);
            } else {
                card.addEventListener('mouseenter', () => {
                    const v = card.querySelector('.war-card-preview');
                    window.SANGUO_ASSETS?.loadVideoSource?.(v);
                    v?.play().catch(() => {});
                });
                card.addEventListener('mouseleave', () => {
                    const v = card.querySelector('.war-card-preview');
                    if (v) { v.pause(); v.currentTime = 0; }
                });
            }
        });
    }

    function playMarathon() {
        const feat = featured();
        if (!feat.length) return;
        const g = feat[0];
        if (g.perspectives?.[0]) {
            open(g.perspectives[0].src, g.perspectives[0].title, { group: g });
            document.getElementById('cinema')?.scrollIntoView({ behavior: 'smooth' });
        }
    }

    window.__WAR_CINEMA_V2 = true;
    window.playFullBattleVideo = function (src, title, opts) {
        open(src, title, opts || {});
    };
    window.SANGUO_WAR_CINEMA = { open, close, renderBattleGroups, isOpen: () => S.open };

    function init() {
        document.getElementById('war-cinema-play-all')?.addEventListener('click', playMarathon);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
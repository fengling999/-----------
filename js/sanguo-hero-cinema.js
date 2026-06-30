// 三国演义 · 封面背景 · 电影级动态层（原图不动，叠加动态影像）
(function () {
    'use strict';

    const MODES = {
        cinema: {
            label: '原画·电影',
            battle: null,
            mp4: 'assets/scenes/hero-keyart-cinema.mp4',
            desc: '同风格 IMAX 无缝循环 · 原画不动 · 大气粒子',
        },
        hulao: { label: '虎牢关', battle: 'assets/battles/hulao-pass-wide-duel.mp4' },
        chibi: { label: '赤壁', battle: 'assets/battles/red-cliffs-zhouyu-perspective.mp4' },
        guandu: { label: '官渡', battle: 'assets/battles/guandu-wuchao-raid.mp4' },
        yiling: { label: '夷陵', battle: 'assets/battles/yiling-luxun-fire.mp4' },
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function loadVideo(video, src) {
        if (!video || !src) return;
        const abs = new URL(src, location.href).href;
        let source = video.querySelector('source');
        if (source) {
            if (source.src === abs && video.dataset.loaded === '1') return;
            source.src = src;
        } else if (video.src && video.src === abs && video.dataset.loaded === '1') {
            return;
        } else {
            video.src = src;
        }
        video.dataset.loaded = '1';
        video.load();
    }

    function buildSwitcher(host, onPick) {
        const saved = localStorage.getItem('sanguo-hero-mode') || 'cinema';
        const initial = MODES[saved] ? saved : 'cinema';
        host.innerHTML = Object.keys(MODES).map(key => {
            const m = MODES[key];
            const active = key === initial;
            return `<button type="button" class="hero-mode-btn${active ? ' active' : ''}" data-hero-mode="${key}" title="${m.desc || m.label}">${m.label}</button>`;
        }).join('');
        host.querySelectorAll('.hero-mode-btn').forEach(btn => {
            btn.addEventListener('click', () => onPick(btn.dataset.heroMode));
        });
        return initial;
    }

    function createParticles(w, h, n) {
        const out = [];
        for (let i = 0; i < n; i++) {
            const layer = Math.random();
            out.push({
                x: Math.random() * w,
                y: Math.random() * h,
                r: layer > 0.7 ? 0.3 + Math.random() * 1.2 : 0.6 + Math.random() * 2.4,
                vx: (Math.random() - 0.5) * (layer > 0.7 ? 0.12 : 0.22),
                vy: -0.06 - Math.random() * (layer > 0.7 ? 0.2 : 0.45),
                a: 0.06 + Math.random() * (layer > 0.7 ? 0.18 : 0.38),
                hue: Math.random() > 0.78 ? 12 : 42,
                glow: layer > 0.55,
                trail: layer > 0.82 ? 3 + Math.random() * 5 : 0,
            });
        }
        return out;
    }

    function createMistBands(w, h) {
        const bands = [];
        const count = Math.max(4, Math.floor(w / 280));
        for (let i = 0; i < count; i++) {
            bands.push({
                y: Math.random() * h,
                w: w * (0.35 + Math.random() * 0.55),
                h: 40 + Math.random() * 120,
                vx: 0.04 + Math.random() * 0.14,
                phase: Math.random() * Math.PI * 2,
                a: 0.03 + Math.random() * 0.06,
            });
        }
        return bands;
    }

    function drawCoverRect(context, image, w, h, zoom, offX, offY) {
        if (!image.naturalWidth) return;
        const ir = image.naturalWidth / image.naturalHeight;
        const cr = w / h;
        let dw, dh;
        if (ir > cr) {
            dh = h * zoom;
            dw = dh * ir;
        } else {
            dw = w * zoom;
            dh = dw / ir;
        }
        const dx = (w - dw) / 2 + offX * w;
        const dy = (h - dh) / 2 + offY * h - h * 0.04;
        context.drawImage(image, dx, dy, dw, dh);
    }

    function startHeroAtmosphere(stage, mistCanvas, particleCanvas) {
        const mctx = mistCanvas.getContext('2d', { alpha: true });
        const pctx = particleCanvas.getContext('2d', { alpha: true });
        let w = 0, h = 0, dpr = 1;
        let t = 0;
        let particles = [];
        let mistBands = [];
        let raf = 0;

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = stage.getBoundingClientRect();
            w = Math.max(1, Math.floor(rect.width));
            h = Math.max(1, Math.floor(rect.height));
            mistCanvas.width = w * dpr;
            mistCanvas.height = h * dpr;
            particleCanvas.width = w * dpr;
            particleCanvas.height = h * dpr;
            mistCanvas.style.width = w + 'px';
            mistCanvas.style.height = h + 'px';
            particleCanvas.style.width = w + 'px';
            particleCanvas.style.height = h + 'px';
            mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            particles = createParticles(w, h, Math.floor((w * h) / 7500));
            mistBands = createMistBands(w, h);
        }

        function frame(now) {
            t = now;
            mctx.clearRect(0, 0, w, h);
            mistBands.forEach(b => {
                b.x = (b.x || -b.w * 0.3) + b.vx;
                if (b.x > w + b.w * 0.2) { b.x = -b.w; b.y = Math.random() * h * 0.7; }
                const drift = Math.sin(t * 0.00035 + b.phase) * 18;
                const grad = mctx.createLinearGradient(b.x, b.y + drift, b.x + b.w, b.y + drift);
                grad.addColorStop(0, 'rgba(197,162,110,0)');
                grad.addColorStop(0.35, `rgba(220,200,160,${b.a})`);
                grad.addColorStop(0.65, `rgba(180,150,110,${b.a * 0.85})`);
                grad.addColorStop(1, 'rgba(197,162,110,0)');
                mctx.fillStyle = grad;
                mctx.fillRect(b.x, b.y + drift - b.h * 0.5, b.w, b.h);
            });

            pctx.clearRect(0, 0, w, h);
            particles.forEach(p => {
                const sway = Math.sin(t * 0.001 + p.y * 0.01) * 0.06;
                p.x += p.vx + sway;
                p.y += p.vy;
                if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
                if (p.x < -12) p.x = w + 12;
                if (p.x > w + 12) p.x = -12;
                const flicker = 0.6 + 0.4 * Math.sin(t * 0.004 + p.x * 0.02);
                const col = p.hue === 12
                    ? `rgba(220,90,60,${p.a * flicker})`
                    : `rgba(197,162,110,${p.a * flicker})`;
                if (p.trail) {
                    pctx.beginPath();
                    pctx.strokeStyle = col;
                    pctx.lineWidth = p.r * 0.6;
                    pctx.moveTo(p.x, p.y + p.trail);
                    pctx.lineTo(p.x, p.y);
                    pctx.stroke();
                }
                if (p.glow) {
                    const g = pctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
                    g.addColorStop(0, col);
                    g.addColorStop(1, 'rgba(0,0,0,0)');
                    pctx.fillStyle = g;
                    pctx.beginPath();
                    pctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
                    pctx.fill();
                }
                pctx.beginPath();
                pctx.fillStyle = col;
                pctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                pctx.fill();
            });

            raf = requestAnimationFrame(frame);
        }

        resize();
        window.addEventListener('resize', resize);
        raf = requestAnimationFrame(frame);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
        };
    }

    function startCanvasKenBurns(stage, img, canvas) {
        const ctx = canvas.getContext('2d', { alpha: true });
        let w = 0, h = 0, dpr = 1;
        let t = 0;
        let raf = 0;

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = stage.getBoundingClientRect();
            w = Math.max(1, Math.floor(rect.width));
            h = Math.max(1, Math.floor(rect.height));
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function frame(now) {
            t = now;
            const zoom = 1.04 + 0.06 * Math.sin(t * 0.00022);
            const panX = 0.024 * Math.sin(t * 0.00016);
            const panY = -0.018 * Math.cos(t * 0.00018);
            ctx.clearRect(0, 0, w, h);
            ctx.globalAlpha = 0.93;
            drawCoverRect(ctx, img, w, h, zoom, panX, panY);
            ctx.globalAlpha = 1;
            raf = requestAnimationFrame(frame);
        }

        resize();
        window.addEventListener('resize', resize);
        raf = requestAnimationFrame(frame);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
        };
    }

    function init() {
        const stage = document.querySelector('.hero-stage');
        const img = document.querySelector('.hero-keyart-img');
        const battleVideo = document.getElementById('hero-video');
        const switcher = document.querySelector('.hero-video-switcher');
        if (!stage || !img || !switcher) return;

        window.__HERO_CINEMA_V2 = true;
        window.__HERO_CINEMA_ACTIVE = true;

        let cinemaCanvas = document.getElementById('hero-cinema-canvas');
        let mistCanvas = document.getElementById('hero-mist-canvas');
        let particleCanvas = document.getElementById('hero-particles-canvas');
        if (!cinemaCanvas) {
            cinemaCanvas = document.createElement('canvas');
            cinemaCanvas.id = 'hero-cinema-canvas';
            cinemaCanvas.className = 'hero-cinema-canvas';
            cinemaCanvas.setAttribute('aria-hidden', 'true');
            stage.insertBefore(cinemaCanvas, battleVideo);
        }
        if (!particleCanvas) {
            particleCanvas = document.createElement('canvas');
            particleCanvas.id = 'hero-particles-canvas';
            particleCanvas.className = 'hero-particles-canvas';
            particleCanvas.setAttribute('aria-hidden', 'true');
            const scrim = stage.querySelector('.hero-scrim');
            stage.insertBefore(particleCanvas, scrim || null);
        }
        if (!mistCanvas) {
            mistCanvas = document.createElement('canvas');
            mistCanvas.id = 'hero-mist-canvas';
            mistCanvas.className = 'hero-mist-canvas';
            mistCanvas.setAttribute('aria-hidden', 'true');
            stage.insertBefore(mistCanvas, particleCanvas);
        }

        let godrays = stage.querySelector('.hero-godrays');
        if (!godrays) {
            godrays = document.createElement('div');
            godrays.className = 'hero-godrays';
            godrays.setAttribute('aria-hidden', 'true');
            stage.insertBefore(godrays, particleCanvas);
        }
        if (!stage.querySelector('.hero-cinema-letterbox')) {
            const barTop = document.createElement('div');
            barTop.className = 'hero-cinema-letterbox top';
            barTop.setAttribute('aria-hidden', 'true');
            const barBot = document.createElement('div');
            barBot.className = 'hero-cinema-letterbox bot';
            barBot.setAttribute('aria-hidden', 'true');
            const scrim = stage.querySelector('.hero-scrim');
            stage.insertBefore(barTop, scrim || null);
            stage.insertBefore(barBot, scrim || null);
        }

        let progress = stage.querySelector('.hero-cinema-progress');
        if (!progress) {
            progress = document.createElement('div');
            progress.className = 'hero-cinema-progress';
            progress.innerHTML = '<div class="hero-cinema-progress-bar"></div>';
            switcher.parentNode.insertBefore(progress, switcher);
        }
        const progressBar = progress.querySelector('.hero-cinema-progress-bar');

        let stopKenBurns = null;
        let stopAtmosphere = null;
        let mode = 'cinema';
        let visible = false;

        function ensureAtmosphere() {
            if (stopAtmosphere || reduced) return;
            stopAtmosphere = startHeroAtmosphere(stage, mistCanvas, particleCanvas);
        }

        function haltKenBurns() {
            if (!stopKenBurns) return;
            stopKenBurns();
            stopKenBurns = null;
        }

        function ensureKenBurns() {
            if (stopKenBurns || reduced || !img.complete) return;
            stopKenBurns = startCanvasKenBurns(stage, img, cinemaCanvas);
        }
        let cinemaMp4 = document.getElementById('hero-cinema-mp4');
        if (!cinemaMp4) {
            cinemaMp4 = document.createElement('video');
            cinemaMp4.id = 'hero-cinema-mp4';
            cinemaMp4.className = 'hero-cinema-mp4';
            cinemaMp4.muted = true;
            cinemaMp4.loop = true;
            cinemaMp4.playsInline = true;
            cinemaMp4.setAttribute('playsinline', '');
            cinemaMp4.preload = 'none';
            cinemaMp4.poster = img.currentSrc || img.src;
            cinemaMp4.setAttribute('aria-hidden', 'true');
            stage.insertBefore(cinemaMp4, battleVideo);
            cinemaMp4.addEventListener('error', () => {
                cinemaMp4.dataset.failed = '1';
                cinemaMp4.dataset.loaded = '';
                if (mode === 'cinema') setMode('cinema');
            });
            let mp4Src = MODES.cinema.mp4;
            if (mp4Src && window.HERO_VIDEO_VERSION) {
                mp4Src = mp4Src + (mp4Src.includes('?') ? '&' : '?') + 'v=' + window.HERO_VIDEO_VERSION;
            }
            if (mp4Src) {
                fetch(mp4Src, { method: 'HEAD' }).then(r => {
                    if (!r.ok) return;
                    loadVideo(cinemaMp4, mp4Src);
                    if (mode === 'cinema') setMode('cinema');
                }).catch(() => {});
            }
        }

        function setMode(key) {
            if (!MODES[key]) return;
            mode = key;
            localStorage.setItem('sanguo-hero-mode', key);
            switcher.querySelectorAll('.hero-mode-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.heroMode === key);
            });

            stage.dataset.heroMode = key;
            const isCinema = key === 'cinema';

            if (isCinema) {
                battleVideo.classList.remove('is-playing');
                battleVideo.pause();
                particleCanvas.classList.add('is-live');
                mistCanvas.classList.add('is-live');
                godrays.classList.add('is-live');
                ensureAtmosphere();
                const useMp4 = cinemaMp4.dataset.loaded === '1';
                if (useMp4 && cinemaMp4.dataset.failed !== '1') {
                    haltKenBurns();
                    cinemaCanvas.classList.remove('is-live');
                    cinemaMp4.classList.add('is-live');
                    stage.classList.add('hero-mp4-live');
                    if (visible) cinemaMp4.play().catch(() => ensureKenBurns());
                } else {
                    stage.classList.remove('hero-mp4-live');
                    cinemaMp4.classList.remove('is-live');
                    cinemaMp4.pause();
                    cinemaCanvas.classList.add('is-live');
                    ensureKenBurns();
                }
            } else {
                stage.classList.remove('hero-mp4-live');
                haltKenBurns();
                cinemaMp4.classList.remove('is-live');
                cinemaMp4.pause();
                cinemaCanvas.classList.remove('is-live');
                mistCanvas.classList.remove('is-live');
                particleCanvas.classList.toggle('is-live', true);
                godrays.classList.add('is-live');
                loadVideo(battleVideo, MODES[key].battle);
                if (visible) {
                    battleVideo.play().catch(() => {});
                }
                battleVideo.classList.add('is-playing');
            }
        }

        function onVisibility(entries) {
            entries.forEach(entry => {
                visible = entry.isIntersecting;
                if (!visible) {
                    battleVideo.pause();
                    cinemaMp4.pause();
                    return;
                }
                if (mode === 'cinema') {
                    ensureAtmosphere();
                    if (cinemaMp4.classList.contains('is-live')) {
                        cinemaMp4.play().catch(() => {});
                    } else {
                        ensureKenBurns();
                    }
                } else {
                    battleVideo.play().catch(() => {});
                }
            });
        }

        if (reduced) {
            switcher.style.display = 'none';
            progress.style.display = 'none';
            return;
        }

        mode = buildSwitcher(switcher, setMode);

        const boot = () => {
            setMode(mode);
            if (img.complete) return;
            img.addEventListener('load', () => setMode(mode), { once: true });
        };
        boot();

        if ('IntersectionObserver' in window) {
            const obs = new IntersectionObserver(onVisibility, { threshold: 0.12 });
            obs.observe(stage);
        } else {
            visible = true;
            battleVideo.play?.().catch(() => {});
        }

        function updateProgress(video) {
            if (!video.duration) return;
            const pct = (video.currentTime / video.duration) * 100;
            progressBar.style.width = pct.toFixed(2) + '%';
        }

        battleVideo.addEventListener('timeupdate', () => {
            if (mode === 'cinema' || !battleVideo.duration) return;
            updateProgress(battleVideo);
        });

        cinemaMp4.addEventListener('timeupdate', () => {
            if (mode !== 'cinema' || !cinemaMp4.classList.contains('is-live')) return;
            updateProgress(cinemaMp4);
        });

        battleVideo.addEventListener('ended', () => {
            progressBar.style.width = '0%';
        });

        window.SANGUO_HERO_CINEMA = { setMode, MODES };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
// 三国演义 · 原创视觉母题引擎
// 注入：水墨晕染滤镜 · 章节朱印 · 星象图 · 飘尘粒子 · 墨迹分隔
(function () {
    'use strict';

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ── 1. 注入 SVG 滤镜 defs（水墨晕染 inkBloom）──────────────
    function injectInkDefs() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'ink-defs');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = `
            <defs>
                <filter id="inkBloom" x="-30%" y="-30%" width="160%" height="160%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" result="noise"/>
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale="34" xChannelSelector="R" yChannelSelector="G"/>
                    <feGaussianBlur stdDeviation="2.2"/>
                </filter>
                <filter id="inkEdge" x="-20%" y="-20%" width="140%" height="140%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3" result="n"/>
                    <feDisplacementMap in="SourceGraphic" in2="n" scale="18"/>
                </filter>
            </defs>`;
        document.body.appendChild(svg);
    }

    // ── 2. 章节标题朱印母题 ────────────────────────────────────
    // 给每个 section 的主标题前加一枚朱砂印（站点视觉签名）
    const SECTION_SEALS = [
        { sel: '#journeys',   char: '游' },
        { sel: '#characters', char: '人' },
        { sel: '#cinema',     char: '戰' },
        { sel: '#atlas',      char: '圖' },
        { sel: '#archive',    char: '檔' },
    ];
    function injectSeals() {
        SECTION_SEALS.forEach(({ sel, char }) => {
            const section = document.querySelector(sel);
            if (!section) return;
            // 找该 section 内第一个大标题
            const title = section.querySelector('h2, h3, .section-title');
            if (!title || title.dataset.sealed) return;
            title.dataset.sealed = '1';
            // 包一层 flex 行
            const row = document.createElement('div');
            row.className = 'section-title-row';
            const seal = document.createElement('span');
            seal.className = 'seal-stamp';
            seal.setAttribute('aria-hidden', 'true');
            seal.textContent = char;
            title.parentNode.insertBefore(row, title);
            row.appendChild(seal);
            row.appendChild(title);
        });
    }

    // ── 3. 章节水墨晕染背景 ────────────────────────────────────
    const WASH_MAP = [
        { sel: '#characters', tone: 'gold',  pos: 'top:-6%;left:-8%;width:46%;height:48%' },
        { sel: '#cinema',     tone: 'blood', pos: 'top:2%;right:-10%;width:52%;height:55%' },
        { sel: '#atlas',      tone: 'jade',  pos: 'top:-4%;left:10%;width:48%;height:50%' },
        { sel: '#archive',    tone: 'gold',  pos: 'bottom:-8%;right:-6%;width:44%;height:46%' },
        { sel: '#journeys',   tone: 'gold',  pos: 'top:0;left:-6%;width:40%;height:44%' },
    ];
    function injectWashes() {
        WASH_MAP.forEach(({ sel, tone, pos }) => {
            const section = document.querySelector(sel);
            if (!section) return;
            if (getComputedStyle(section).position === 'static') section.style.position = 'relative';
            if (!section.style.overflow) section.style.overflow = 'hidden';
            const wash = document.createElement('div');
            wash.className = `ink-wash ink-wash--${tone}`;
            wash.style.cssText = pos;
            section.insertBefore(wash, section.firstChild);
        });
    }

    // ── 4. 星象图母题（hero + atlas）───────────────────────────
    // 程序化生成星点 + 连线，形成"天象/命运"意象
    function buildStarField(host, count, links) {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'star-field');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        svg.setAttribute('viewBox', '0 0 1000 600');
        svg.setAttribute('aria-hidden', 'true');
        const stars = [];
        for (let i = 0; i < count; i++) {
            const x = Math.random() * 1000, y = Math.random() * 600;
            stars.push({ x, y });
            const c = document.createElementNS(ns, 'circle');
            c.setAttribute('cx', x.toFixed(1));
            c.setAttribute('cy', y.toFixed(1));
            const bright = Math.random() > 0.82;
            c.setAttribute('r', (bright ? 1.6 : 0.5 + Math.random() * 0.9).toFixed(2));
            if (bright) c.setAttribute('class', 'star-bright');
            svg.appendChild(c);
        }
        // 连线：把邻近亮星连成星座
        for (let i = 0; i < links; i++) {
            const a = stars[Math.floor(Math.random() * stars.length)];
            let b = null, best = 1e9;
            for (let k = 0; k < 6; k++) {
                const cand = stars[Math.floor(Math.random() * stars.length)];
                const d = Math.hypot(cand.x - a.x, cand.y - a.y);
                if (d > 8 && d < best) { best = d; b = cand; }
            }
            if (b && best < 180) {
                const ln = document.createElementNS(ns, 'line');
                ln.setAttribute('x1', a.x.toFixed(1)); ln.setAttribute('y1', a.y.toFixed(1));
                ln.setAttribute('x2', b.x.toFixed(1)); ln.setAttribute('y2', b.y.toFixed(1));
                svg.insertBefore(ln, svg.firstChild);
            }
        }
        host.appendChild(svg);
        // 进入视口后淡入
        const io = new IntersectionObserver((es) => {
            es.forEach(e => { if (e.isIntersecting) svg.classList.add('is-visible'); });
        }, { threshold: 0.15 });
        io.observe(host);
        return svg;
    }
    function injectStarFields() {
        const hero = document.querySelector('#main-content');
        if (hero) buildStarField(hero, 90, 26);
        const atlas = document.querySelector('#atlas');
        if (atlas) {
            if (getComputedStyle(atlas).position === 'static') atlas.style.position = 'relative';
            buildStarField(atlas, 70, 20);
        }
    }

    // ── 5. 飘尘/余烬粒子 ───────────────────────────────────────
    function injectDust() {
        if (reduced) return;
        const layer = document.createElement('div');
        layer.className = 'dust-layer';
        layer.setAttribute('aria-hidden', 'true');
        const N = window.innerWidth < 768 ? 14 : 26;
        for (let i = 0; i < N; i++) {
            const m = document.createElement('span');
            m.className = 'dust-mote';
            const size = (1 + Math.random() * 2.4).toFixed(1);
            m.style.width = m.style.height = size + 'px';
            m.style.left = (Math.random() * 100) + 'vw';
            m.style.bottom = '-10px';
            m.style.setProperty('--mote-dx', (Math.random() * 120 - 60).toFixed(0) + 'px');
            m.style.setProperty('--mote-op', (0.15 + Math.random() * 0.4).toFixed(2));
            const dur = (16 + Math.random() * 22).toFixed(1);
            m.style.animationDuration = dur + 's';
            m.style.animationDelay = (-Math.random() * dur) + 's';
            if (Math.random() > 0.7) m.style.background = 'rgba(192,67,47,0.5)'; // 少量余烬偏红
            layer.appendChild(m);
        }
        document.body.appendChild(layer);
    }

    // ── 6. 章节电影背景（静态图 / cinemagraph 循环）────────────
    function injectSectionBackgrounds() {
        if (!window.SANGUO_SCENES) return;
        const ids = ['journeys', 'characters', 'cinema', 'atlas', 'archive'];
        ids.forEach(id => {
            const section = document.getElementById(id);
            if (!section || section.querySelector('.section-cinema-bg')) return;
            const bg = window.SANGUO_SCENES.resolveSectionBg(id);
            if (!bg) return;
            if (getComputedStyle(section).position === 'static') section.style.position = 'relative';
            if (!section.style.overflow) section.style.overflow = 'hidden';

            const wrap = document.createElement('div');
            wrap.className = 'section-cinema-bg';
            wrap.style.setProperty('--section-bg-opacity', String(bg.opacity != null ? bg.opacity : 0.3));

            if (!reduced && bg.mp4) {
                const vid = document.createElement('video');
                vid.className = 'section-cinema-vid';
                vid.muted = true;
                vid.loop = true;
                vid.playsInline = true;
                vid.setAttribute('aria-hidden', 'true');
                vid.preload = 'none';
                const src = document.createElement('source');
                src.src = bg.mp4;
                src.type = 'video/mp4';
                vid.appendChild(src);
                vid.style.objectPosition = bg.objectPosition;
                wrap.appendChild(vid);
                const io = new IntersectionObserver((entries, o) => {
                    entries.forEach(e => {
                        if (e.isIntersecting) {
                            if (!vid.dataset.loaded) { vid.load(); vid.dataset.loaded = '1'; }
                            vid.play().catch(() => {});
                        } else vid.pause();
                    });
                }, { threshold: 0.08, rootMargin: '80px' });
                io.observe(section);
            } else {
                const img = document.createElement('img');
                img.className = 'section-cinema-img';
                img.src = bg.jpg;
                img.alt = '';
                img.decoding = 'async';
                img.loading = 'lazy';
                img.style.objectPosition = bg.objectPosition;
                wrap.appendChild(img);
            }
            section.insertBefore(wrap, section.firstChild);
        });
    }

    // ── 7. 墨迹分隔：升级现有 section-divider ──────────────────
    function upgradeDividers() {
        document.querySelectorAll('.section-divider').forEach(d => {
            d.classList.add('ink-divider');
            d.style.background = '';
            d.style.height = '';
        });
    }

    function init() {
        try { injectInkDefs(); } catch (e) {}
        try { injectWashes(); } catch (e) {}
        try { injectSectionBackgrounds(); } catch (e) {}
        try { injectSeals(); } catch (e) {}
        try { injectStarFields(); } catch (e) {}
        try { injectDust(); } catch (e) {}
        try { upgradeDividers(); } catch (e) {}
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(init, 200));
    } else {
        setTimeout(init, 200);
    }
})();

// 三国演义 · 电影级编排引擎
// 开场 Intro · 滚动揭示运镜 · 视差景深
(function () {
    'use strict';

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ════════ 1. 电影级开场 Intro ════════
       首次进站：黑场 → 朱印落印 → 标题墨迹浮现 → 上提淡出
       每会话只播一次 */
    function playIntro() {
        if (reduced) return;
        if (sessionStorage.getItem('sg-intro-played')) return;
        sessionStorage.setItem('sg-intro-played', '1');

        const o = document.createElement('div');
        o.className = 'sg-intro';
        o.setAttribute('aria-hidden', 'true');
        o.innerHTML = `
            <div class="sg-intro-inner">
                <div class="sg-intro-seal">三</div>
                <div class="sg-intro-title">三國演義</div>
                <div class="sg-intro-sub">ROMANCE OF THE THREE KINGDOMS</div>
                <div class="sg-intro-line"></div>
                <div class="sg-intro-era">184 — 280 AD · 命運檔案館</div>
            </div>
            <button class="sg-intro-skip" type="button">跳过 ▸</button>`;
        document.body.appendChild(o);
        document.documentElement.style.overflow = 'hidden';

        const finish = () => {
            o.classList.add('sg-intro-out');
            document.documentElement.style.overflow = '';
            // 触发音效系统的进场（若用户已开启）
            setTimeout(() => o.remove(), 1300);
        };
        o.querySelector('.sg-intro-skip').addEventListener('click', finish);
        // 自动播放节奏
        requestAnimationFrame(() => o.classList.add('sg-intro-in'));
        const t = setTimeout(finish, 3600);
        o.addEventListener('click', (e) => {
            if (e.target.classList.contains('sg-intro-skip')) { clearTimeout(t); }
        });
    }

    /* ════════ 2. 滚动揭示运镜 ════════
       元素进入视口时上浮淡入；标题按词错峰浮现 */
    function setupReveal() {
        // 自动标记可揭示元素
        const candidates = [
            'section h2', 'section h3',
            '.character-card', '.lore-text', '.nolan-quote',
            '.archive-label', '[data-reveal]'
        ];
        const els = new Set();
        candidates.forEach(s => document.querySelectorAll(s).forEach(e => els.add(e)));

        const io = new IntersectionObserver((entries, obs) => {
            entries.forEach(e => {
                if (!e.isIntersecting) return;
                const el = e.target;
                el.classList.add('sg-revealed');
                obs.unobserve(el);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

        let i = 0;
        els.forEach(el => {
            if (el.classList.contains('sg-reveal')) return;
            el.classList.add('sg-reveal');
            // 卡片网格做轻微错峰
            if (el.classList.contains('character-card')) {
                el.style.transitionDelay = ((i++ % 8) * 40) + 'ms';
            }
            io.observe(el);
        });
    }

    /* ════════ 3. 视差景深 ════════
       hero 视频/星象/墨晕随滚动以不同速率位移，制造纵深 */
    function setupParallax() {
        if (reduced) return;
        const layers = [];
        const hero = document.querySelector('#main-content');
        if (hero) {
            const video = hero.querySelector('#hero-video');
            const stars = hero.querySelector('.star-field');
            const grain = hero.querySelector('.hero-film-grain');
            if (video) layers.push({ el: video, rate: 0.28 });
            if (stars) layers.push({ el: stars, rate: 0.14 });
            if (grain) layers.push({ el: grain, rate: 0.06 });
            // hero 文案轻微反向上浮
            const copy = hero.querySelector('.relative.max-w-5xl');
            if (copy) layers.push({ el: copy, rate: -0.12, fade: true });
        }
        // 章节墨晕缓动
        document.querySelectorAll('.ink-wash').forEach((w, k) => {
            layers.push({ el: w, rate: 0.08 + (k % 3) * 0.04, scoped: true });
        });

        if (!layers.length) return;
        let ticking = false;
        function update() {
            const vh = window.innerHeight;
            layers.forEach(L => {
                let shift;
                if (L.scoped) {
                    const r = L.el.getBoundingClientRect();
                    shift = (r.top + r.height / 2 - vh / 2) * -L.rate;
                } else {
                    shift = window.scrollY * L.rate;
                }
                L.el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
                if (L.fade) {
                    const o = Math.max(0, 1 - window.scrollY / (vh * 0.7));
                    L.el.style.opacity = o.toFixed(2);
                }
            });
            ticking = false;
        }
        window.addEventListener('scroll', () => {
            if (!ticking) { requestAnimationFrame(update); ticking = true; }
        }, { passive: true });
        update();
    }

    /* ════════ 4. Hero 视频淡入（播放时叠在 key art 之上）════════ */
    function setupHeroVideo() {
        const v = document.getElementById('hero-video');
        if (!v) return;
        v.addEventListener('playing', () => v.classList.add('is-playing'));
        v.addEventListener('emptied', () => v.classList.remove('is-playing'));
        v.addEventListener('error', () => v.classList.remove('is-playing'));
    }

    function init() {
        try { setupReveal(); } catch (e) {}
        try { setupParallax(); } catch (e) {}
        try { setupHeroVideo(); } catch (e) {}
    }

    // Intro 尽早播（不等 DOMContentLoaded 太久）
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { playIntro(); setTimeout(init, 250); });
    } else {
        playIntro();
        setTimeout(init, 250);
    }
})();

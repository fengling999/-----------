// 资产分层加载：视频懒加载、可见性触发
(function () {
    'use strict';

    window.PORTRAIT_VERSION = '20260630v4';
    window.BATTLE_VIDEO_VERSION = '20260630v5';
    window.HERO_VIDEO_VERSION = '20260630v4';
    window.SCENE_VIDEO_VERSION = '20260630v4';

    function withVideoVersion(src) {
        if (!src || src.includes('?v=')) return src;
        const v = window.BATTLE_VIDEO_VERSION;
        return v ? `${src}?v=${v}` : src;
    }

    function loadVideoSource(video) {
        if (!video || video.dataset.loaded) return;
        const source = video.querySelector('source');
        let src = video.dataset.src || source?.dataset?.src || source?.getAttribute('src');
        if (!src) return;
        src = withVideoVersion(src);
        if (source) {
            source.src = src;
            source.removeAttribute('data-src');
        } else {
            video.src = src;
        }
        video.dataset.loaded = '1';
        video.load();
    }

    function observeLazyVideos(root) {
        if (!('IntersectionObserver' in window)) {
            root.querySelectorAll('video[data-src], video.lazy-video').forEach(loadVideoSource);
            return;
        }
        const obs = new IntersectionObserver((entries, o) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                loadVideoSource(entry.target);
                o.unobserve(entry.target);
            });
        }, { rootMargin: '120px', threshold: 0.05 });
        root.querySelectorAll('video[data-src], video.lazy-video').forEach(v => obs.observe(v));
    }

    function initHeroLazyVideo() {
        if (window.__HERO_CINEMA_V2 || window.__HERO_CINEMA_ACTIVE) return;
        const video = document.getElementById('hero-video');
        const source = document.getElementById('hero-video-source');
        if (!video || !source) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) return;

        const hulao = source.getAttribute('src') || source.dataset.src || 'assets/battles/hulao-pass-wide-duel.mp4';
        source.removeAttribute('src');
        source.dataset.src = hulao;
        video.preload = 'none';

        const boot = () => {
            if (video.dataset.loaded) return;
            loadVideoSource(video);
            video.play().catch(() => {});
        };

        const obs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) boot();
                else video.pause();
            });
        }, { threshold: 0.15 });
        obs.observe(video);
    }

    // ── 图片懒加载：补充 IntersectionObserver ──
    // 原因：reveal-on-scroll 对 <section> 施加 transform:translateY(30px) + opacity:0，
    // 部分浏览器在此条件下 native loading="lazy" 推迟触发甚至跳过；
    // 本函数在卡片进入视口 300px 前强制启动加载，作为可靠保障。
    function observeLazyImages(root) {
        root = root || document;
        if (!('IntersectionObserver' in window)) return;
        const imgs = root.querySelectorAll('img.portrait-unified[loading="lazy"]');
        if (!imgs.length) return;
        const obs = new IntersectionObserver((entries, o) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const img = entry.target;
                // 若 native lazy 尚未开始加载（图像仍为 0 宽），手动触发
                if (!img.complete && img.naturalWidth === 0) {
                    const src = img.currentSrc || img.src;
                    if (src) { img.src = ''; img.src = src; }
                }
                o.unobserve(img);
            });
        }, { rootMargin: '300px 0px', threshold: 0 });
        imgs.forEach(img => obs.observe(img));
    }

    window.SANGUO_ASSETS = {
        loadVideoSource,
        observeLazyVideos,
        observeLazyImages,
        initHeroLazyVideo
    };
})();
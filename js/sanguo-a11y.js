// WCAG 2.1 增强 · 键盘导航 · 屏幕阅读器
(function () {
    'use strict';

    const announcer = () => {
        let el = document.getElementById('sr-announcer');
        if (!el) {
            el = document.createElement('div');
            el.id = 'sr-announcer';
            el.className = 'sr-announcer';
            el.setAttribute('aria-live', 'polite');
            el.setAttribute('aria-atomic', 'true');
            document.body.appendChild(el);
        }
        return el;
    };

    function announce(msg) {
        const el = announcer();
        el.textContent = '';
        requestAnimationFrame(() => { el.textContent = msg; });
    }

    function enhanceCards() {
        document.querySelectorAll('.character-card:not([tabindex])').forEach(card => {
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            const name = card.querySelector('h3, .char-name')?.textContent?.trim();
            if (name) card.setAttribute('aria-label', `打开 ${name} 命运档案`);
            card.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    card.click();
                }
            });
        });
    }

    function skipLink() {
        if (document.querySelector('.skip-link')) return;
        const a = document.createElement('a');
        a.href = '#characters';
        a.className = 'skip-link';
        a.textContent = '跳过导航，进入人物馆';
        document.body.prepend(a);
    }

    function keyboardNav() {
        document.addEventListener('keydown', e => {
            if (e.altKey && e.key === '1') { e.preventDefault(); document.querySelector('[href="#characters"]')?.click(); announce('人物馆'); }
            if (e.altKey && e.key === '2') { e.preventDefault(); document.querySelector('[href="#cinema"]')?.click(); announce('战役影院'); }
            if (e.altKey && e.key === '3') { e.preventDefault(); document.querySelector('[href="#atlas"]')?.click(); announce('天下图谱'); }
            if (e.altKey && e.key === '4') { e.preventDefault(); document.querySelector('[href="#archive"]')?.click(); announce('资料库'); }
        });
    }

    function init() {
        document.body.classList.add('a11y-enhanced');
        skipLink();
        keyboardNav();
        const obs = new MutationObserver(() => enhanceCards());
        const grid = document.getElementById('character-grid');
        if (grid) {
            obs.observe(grid, { childList: true, subtree: true });
            enhanceCards();
        }
        announce('命运档案馆已加载。Alt+1 人物 Alt+2 战役 Alt+3 图谱 Alt+4 资料库');
    }

    window.SANGUO_A11Y = { init, announce };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
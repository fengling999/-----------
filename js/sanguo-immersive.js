// 叙事化多模态交互 · 操作-音效-语音-视觉联动
(function () {
    'use strict';

    const NARRATIONS = {
        'characters': '人物馆。五十五位命运档案，等待被阅读。',
        'cinema': '战役影院。多视角战争影像，如同 IMAX 银幕。',
        'atlas': '天下图谱。时间线与关系网络，历史在此展开。',
        'archive': '资料库。金句、诗卷与原始文献。',
        'journeys': '策展路径。导演式漫游，一幕接一幕。',
        'characters:zhugeliang': '诸葛亮。鞠躬尽瘁，死而后已。',
        'characters:guanyu': '关羽。义绝千秋，威震华夏。',
        'cinema:chibi': '赤壁之战。火攻改写天下格局。',
        'cinema:guandu': '官渡之战。以寡击众，北方归一。',
    };

    let enabled = localStorage.getItem('sanguo-immersive') !== '0';

    function playClick() {
        if (!enabled || !window.sanguo_audio) return;
        try { window.sanguo_audio.setMode?.('quiet'); } catch (e) {}
    }

    function flashSection(sel) {
        const el = document.querySelector(sel);
        if (!el || !enabled) return;
        el.style.transition = 'box-shadow 0.4s ease';
        el.style.boxShadow = 'inset 0 0 0 2px rgba(197,162,110,0.35)';
        setTimeout(() => { el.style.boxShadow = ''; }, 800);
    }

    function narrate(step, index, pathTitle) {
        if (!enabled || !window.speechSynthesis) return;
        const text = NARRATIONS[step] || `第 ${index + 1} 站：${step}。路径：${pathTitle || ''}`;
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'zh-CN';
        u.rate = 0.9;
        u.volume = 0.85;
        speechSynthesis.cancel();
        setTimeout(() => speechSynthesis.speak(u), 300);
    }

    function bindInteractions() {
        document.addEventListener('click', e => {
            const card = e.target.closest('.character-card, .battle-card, .journey-card, .archive-nav-chip');
            if (card) playClick();
        }, { passive: true });

        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', () => {
                const id = (a.getAttribute('href') || '').slice(1);
                if (id) flashSection('#' + id);
            });
        });
    }

    function init() {
        bindInteractions();
    }

    window.SANGUO_IMMERSIVE = {
        init, narrate, playClick, flashSection,
        setEnabled: v => { enabled = v; localStorage.setItem('sanguo-immersive', v ? '1' : '0'); },
        isEnabled: () => enabled
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
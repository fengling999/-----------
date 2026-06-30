// 三国演义：命运档案馆 — 中英双语国际化
// 语言切换：ZH（中文）/ EN（英文），覆盖主要UI文本

(function () {
    'use strict';

    const TRANSLATIONS = {
        zh: {
            siteTitle: '三国演义：命运档案馆 | 数字史诗',
            heroTitle: '三国演义',
            heroSub: 'Romance of the Three Kingdoms',
            heroBadge: '电影语言启发 · IMAX 风格 · 当代电影化重构',
            heroDesc: '《三国演义：命运档案馆》——以电影语言、关系图谱与交互时间线重构的三国数字史诗。',
            heroDesc2: '55位命运档案，12场战役的多视角战争影像，5条策展漫游路径。',
            btnCharacters: '进入人物馆',
            btnCinema: '进入战役影院',
            pathFrom: '推荐动线',
            pathLiubei: '从刘备开始',
            pathChibi: '从赤壁开始',
            pathTimeline: '从时间线开始',
            scrollDown: '向下滚动',
            prologueLabel: '档案馆序言',
            prologueQuote: '「宁教我负天下人，休教天下人负我」',
            prologueBody: '本馆以当代电影语言与交互叙事，重读《三国演义》中的人物命运与战争视角。',
            navCharacters: '人物馆',
            navCinema: '战役影院',
            navAtlas: '天下图谱',
            navArchive: '资料库',
            charLabel: '人物馆 · 命运档案',
            charTitle: '人物馆',
            filterAll: '全部',
            filterShu: '蜀汉',
            filterWei: '曹魏',
            filterWu: '东吴',
            filterQun: '群雄',
            searchPlaceholder: '搜索人物...',
            cinemaLabel: '战役影院 · 多视角战争',
            cinemaTitle: '战役影院',
            atlasLabel: '天下图谱 · 命运时间线',
            atlasTitle: '命运时间线',
            archiveLabel: '资料库 · 原文与背景',
            archiveTitle: '资料库',
            factionsTitle: '三大阵营志',
            shuDesc: '以仁义立国，桃园结义、隆中对、六出祁山。',
            weiDesc: '北方霸主，官渡一统北方。曹操雄才大略，唯才是举。',
            wuDesc: '据长江天险，周瑜、鲁肃、吕蒙、陆逊四代名将。',
            langToggle: 'EN',
        },
        en: {
            siteTitle: 'Romance of the Three Kingdoms: Destiny Archive | Digital Epic',
            heroTitle: 'Romance of the\nThree Kingdoms',
            heroSub: '三国演义 · 命运档案馆',
            heroBadge: 'Cinematic Language · IMAX Style · Contemporary Reimagining',
            heroDesc: 'The Destiny Archive — a digital epic reconstructing Romance of the Three Kingdoms through cinematic language, relationship maps, and interactive timelines.',
            heroDesc2: '55 character dossiers, 12 battle films, and 5 curated journey paths.',
            btnCharacters: 'Enter Character Hall',
            btnCinema: 'Enter Battle Cinema',
            pathFrom: 'Suggested Paths',
            pathLiubei: 'Start with Liu Bei',
            pathChibi: 'Start with Battle of Red Cliffs',
            pathTimeline: 'Start with Timeline',
            scrollDown: 'Scroll Down',
            prologueLabel: 'Archive Prologue',
            prologueQuote: '"I would rather betray the world than let the world betray me." — Cao Cao',
            prologueBody: 'This archive re-reads the fates and wars of Romance of the Three Kingdoms through contemporary cinematic language and interactive narrative.',
            navCharacters: 'Characters',
            navCinema: 'Battle Cinema',
            navAtlas: 'World Atlas',
            navArchive: 'Archive',
            charLabel: 'Character Hall · Destiny Dossiers',
            charTitle: 'Character Hall',
            filterAll: 'All',
            filterShu: 'Shu Han',
            filterWei: 'Cao Wei',
            filterWu: 'Eastern Wu',
            filterQun: 'Warlords',
            searchPlaceholder: 'Search characters...',
            cinemaLabel: 'Battle Cinema · Multi-Perspective War',
            cinemaTitle: 'Battle Cinema',
            atlasLabel: 'World Atlas · Timeline of Fate',
            atlasTitle: 'Timeline of Fate',
            archiveLabel: 'Archive · Texts & Background',
            archiveTitle: 'Archive',
            factionsTitle: 'Three Kingdoms Chronicles',
            shuDesc: 'Founded on benevolence. Brotherhood of the Peach Garden, Longzhong Plan, Six Northern Expeditions.',
            weiDesc: 'Northern hegemon. Cao Cao\'s talent-based governance unified the north after Guandu.',
            wuDesc: 'Defended by the Yangtze. Four generations of great commanders: Zhou Yu, Lu Su, Lu Meng, Lu Xun.',
            langToggle: '中',
        }
    };

    // 英文人物名映射
    const CHARACTER_NAMES_EN = {
        zhugeliang: 'Zhuge Liang', liubei: 'Liu Bei', guanyu: 'Guan Yu', zhangfei: 'Zhang Fei',
        zhaoyun: 'Zhao Yun', machao: 'Ma Chao', huangzhong: 'Huang Zhong', pangtong: 'Pang Tong',
        jiangwei: 'Jiang Wei', weiyan: 'Wei Yan', caocao: 'Cao Cao', simayi: 'Sima Yi',
        zhouyu: 'Zhou Yu', luxun: 'Lu Xun', lumeng: 'Lu Meng', lusu: 'Lu Su',
        ganning: 'Gan Ning', sunquan: 'Sun Quan', sunce: 'Sun Ce', sunjian: 'Sun Jian',
        lubu: 'Lu Bu', dongzhuo: 'Dong Zhuo', diaochan: 'Diao Chan', yuanshao: 'Yuan Shao',
        xunyu: 'Xun Yu', guojia: 'Guo Jia', zhangliao: 'Zhang Liao', dengai: 'Deng Ai',
        zhonghui: 'Zhong Hui', simazhao: 'Sima Zhao', simashi: 'Sima Shi',
    };

    // 英文称号映射（部分）
    const CHARACTER_TITLES_EN = {
        zhugeliang: 'Prime Minister of Shu Han · Marquis of Wuxiang',
        liubei: 'Emperor Zhaolie of Han · Founder of Shu',
        guanyu: 'Five Tiger Generals · God of War',
        caocao: 'King of Wei · Lord of Chaos',
        simayi: 'Three Kingdoms\' Final Victor',
        zhouyu: 'Grand Marshal of Eastern Wu · Battle of Red Cliffs',
    };

    const GLOSSARY_EN = {
        '桃园结义': 'Oath of the Peach Garden — sworn brotherhood of Liu Bei, Guan Yu, and Zhang Fei',
        '隆中对': 'Longzhong Plan — Zhuge Liang\'s strategy for the Three Kingdoms division',
        '赤壁': 'Red Cliffs (Chibi) — decisive battle of 208 CE',
        '挟天子以令诸侯': 'Holding the emperor to command the lords — Cao Cao\'s political strategy',
        '鞠躬尽瘁': 'Exhaust every effort until death — from Zhuge Liang\'s memorial',
        '五虎上将': 'Five Tiger Generals — Shu Han\'s elite commanders',
        '丞相': 'Chancellor (Chengxiang) — chief minister of Han/Wei/Shu courts',
    };

    let currentLang = localStorage.getItem('sanguo-lang') || 'zh';

    function t(key) {
        return TRANSLATIONS[currentLang]?.[key] || TRANSLATIONS.zh[key] || key;
    }

    // ── 应用翻译 ──────────────────────────────────────────────────
    const MAP = [
        ['[data-i18n="site-title"]', 'siteTitle'],
        ['[data-i18n="hero-title"]', 'heroTitle'],
        ['[data-i18n="hero-sub"]', 'heroSub'],
        ['[data-i18n="hero-badge"]', 'heroBadge'],
        ['[data-i18n="hero-desc"]', 'heroDesc'],
        ['[data-i18n="hero-desc2"]', 'heroDesc2'],
        ['[data-i18n="btn-characters"]', 'btnCharacters'],
        ['[data-i18n="btn-cinema"]', 'btnCinema'],
        ['[data-i18n="path-from"]', 'pathFrom'],
        ['[data-i18n="path-liubei"]', 'pathLiubei'],
        ['[data-i18n="path-chibi"]', 'pathChibi'],
        ['[data-i18n="path-timeline"]', 'pathTimeline'],
        ['[data-i18n="scroll-down"]', 'scrollDown'],
        ['[data-i18n="prologue-label"]', 'prologueLabel'],
        ['[data-i18n="prologue-quote"]', 'prologueQuote'],
        ['[data-i18n="prologue-body"]', 'prologueBody'],
        ['[data-nav="characters"]', 'navCharacters'],
        ['[data-nav="cinema"]', 'navCinema'],
        ['[data-nav="atlas"]', 'navAtlas'],
        ['[data-nav="archive"]', 'navArchive'],
        ['[data-i18n="char-label"]', 'charLabel'],
        ['[data-i18n="char-title"]', 'charTitle'],
        ['[data-i18n="filter-all"]', 'filterAll'],
        ['[data-i18n="filter-shu"]', 'filterShu'],
        ['[data-i18n="filter-wei"]', 'filterWei'],
        ['[data-i18n="filter-wu"]', 'filterWu'],
        ['[data-i18n="filter-qun"]', 'filterQun'],
        ['[data-i18n="cinema-label"]', 'cinemaLabel'],
        ['[data-i18n="cinema-title"]', 'cinemaTitle'],
        ['[data-i18n="atlas-label"]', 'atlasLabel'],
        ['[data-i18n="atlas-title"]', 'atlasTitle'],
        ['[data-i18n="archive-label"]', 'archiveLabel'],
        ['[data-i18n="archive-title"]', 'archiveTitle'],
        ['[data-i18n="factions-title"]', 'factionsTitle'],
        ['[data-i18n="shu-desc"]', 'shuDesc'],
        ['[data-i18n="wei-desc"]', 'weiDesc'],
        ['[data-i18n="wu-desc"]', 'wuDesc'],
        ['#lang-toggle', 'langToggle'],
    ];

    function applyLang() {
        document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
        document.title = t('siteTitle');

        MAP.forEach(([sel, key]) => {
            document.querySelectorAll(sel).forEach(el => {
                if (el.dataset.i18nAttr) {
                    el.setAttribute(el.dataset.i18nAttr, t(key));
                } else {
                    el.textContent = t(key);
                }
            });
        });

        // 搜索框 placeholder
        const searchEl = document.getElementById('char-search');
        if (searchEl) searchEl.placeholder = t('searchPlaceholder');

        // 字符卡片名字（英文模式时显示拼音名）
        if (currentLang === 'en') {
            document.querySelectorAll('[data-char-id]').forEach(card => {
                const id = card.dataset.charId;
                const enName = CHARACTER_NAMES_EN[id];
                const nameEl = card.querySelector('.char-name');
                if (nameEl && enName) nameEl.textContent = enName;
            });
        } else {
            document.querySelectorAll('[data-char-id]').forEach(card => {
                const id = card.dataset.charId;
                const d = window.DEMO_DOSSIERS?.[id];
                const nameEl = card.querySelector('.char-name');
                if (nameEl && d) nameEl.textContent = d.name;
            });
        }

        localStorage.setItem('sanguo-lang', currentLang);
        window.showToast?.(currentLang === 'en' ? 'Switched to English' : '已切换为中文');
    }

    function toggleLang() {
        currentLang = currentLang === 'zh' ? 'en' : 'zh';
        applyLang();
    }

    // ── 注入语言切换按钮 ──────────────────────────────────────────
    function injectToggle() {
        const nav = document.querySelector('#nav .flex.items-center.gap-x-3');
        if (!nav) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'lang-toggle';
        btn.style.cssText = [
            'display:flex', 'align-items:center', 'justify-content:center',
            'width:36px', 'height:36px', 'border-radius:50%',
            'border:1px solid rgba(197,162,110,.35)', 'background:transparent',
            'color:rgba(197,162,110,.8)', 'font-size:11px', 'letter-spacing:1px',
            'cursor:pointer', 'transition:all .2s', 'font-weight:600'
        ].join(';');
        btn.textContent = t('langToggle');
        btn.setAttribute('aria-label', 'Switch language / 切换语言');
        btn.title = 'EN / 中文';
        btn.addEventListener('click', toggleLang);
        btn.addEventListener('mouseenter', () => {
            btn.style.background = 'rgba(197,162,110,.15)';
            btn.style.borderColor = 'rgba(197,162,110,.6)';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.background = 'transparent';
            btn.style.borderColor = 'rgba(197,162,110,.35)';
        });
        nav.insertBefore(btn, nav.firstChild);
    }

    // ── 开放API ────────────────────────────────────────────────────
    window.i18n = {
        t, toggleLang, applyLang, currentLang: () => currentLang,
        EN_NAMES: CHARACTER_NAMES_EN, GLOSSARY_EN, annotate: term => GLOSSARY_EN[term] || ''
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            injectToggle();
            if (currentLang === 'en') applyLang();
        });
    } else {
        injectToggle();
        if (currentLang === 'en') applyLang();
    }
})();

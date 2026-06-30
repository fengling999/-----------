// 场景资产 · 命运漫游时间线映射 · 区块背景 · 统一 focal 规范
(function () {
    'use strict';

    /** 肖像：全站统一（人物馆 / 命运漫游 / 卷宗） */
    window.PORTRAIT_STYLE = window.PORTRAIT_STYLE || {
        filter: 'contrast(1.03) saturate(1.1) brightness(1.02)',
        objectPosition: 'center 14%'
    };

    /** Hero / 宽幅场景：主体偏中上 */
    window.SCENE_STYLE = {
        hero: { objectPosition: 'center 38%', filter: 'contrast(1.03) saturate(1.1) brightness(1.02)' },
        wide: { objectPosition: 'center 42%', filter: 'contrast(1.05) saturate(1.12) brightness(0.98)' },
        battle: { objectPosition: 'center center', filter: 'contrast(1.05) saturate(1.08) brightness(0.96)' }
    };

    function scenePath(base, ext) {
        var v = window.SCENE_VIDEO_VERSION;
        var q = v ? ('?v=' + v) : '';
        return 'assets/scenes/' + base + ext + q;
    }

    /**
     * 命运漫游 timeline 步骤 → 场景资产
     * focal: Ken Burns / zoompan 锚点 (0–1)
     * preferVideo: 有 -cinema.mp4 时优先用电影循环
     */
    window.JOURNEY_SCENE_MAP = {
        taoyuan:      { jpg: 'scene-taoyuan.jpg',      focal: 0.44, preferVideo: true },
        longzhong:    { jpg: 'scene-longzhong.jpg',    focal: 0.46, preferVideo: true },
        chibi:        { jpg: 'battle-chibi.jpg',       focal: 0.40, preferVideo: true },
        liubeidi:     { jpg: 'scene-liubeidi.jpg',     focal: 0.38, preferVideo: true },
        yiling:       { jpg: 'battle-yiling.jpg',      focal: 0.42, preferVideo: true },
        baidi:        { jpg: 'scene-baidi.jpg',        focal: 0.35, preferVideo: true },
        caoyingdi:    { jpg: 'scene-caoyingdi.jpg',    focal: 0.40, preferVideo: true },
        guandu:       { jpg: 'battle-guandu.jpg',      focal: 0.45, preferVideo: true },
        caopichan:    { jpg: 'scene-caopichan.jpg',    focal: 0.38, preferVideo: true },
        wuzhang:      { jpg: 'scene-wuzhang.jpg',      focal: 0.42, preferVideo: true },
        dingjunshan:  { jpg: 'scene-dingjunshan.jpg',  focal: 0.40, preferVideo: true },
        jingzhou:     { jpg: 'scene-jingzhou.jpg',     focal: 0.42, preferVideo: true },
        guanyu_death: { jpg: 'scene-maicheng.jpg',     focal: 0.38, preferVideo: true },
        lubu_death:   { jpg: 'assets/battles/keyframes/baimenlou.jpg', mp4: 'assets/battles/baimenlou-cinema.mp4', focal: 0.44, preferVideo: true },
        chuge:        { jpg: 'scene-chuge.jpg',        focal: 0.45, preferVideo: true },
        jieting:      { jpg: 'scene-jieting.jpg',      focal: 0.42, preferVideo: true },
        shuhanmie:    { jpg: 'scene-shuhanmie.jpg',    focal: 0.40, preferVideo: true }
    };

    /** 策展路径卡片缩略图 */
    window.JOURNEY_POSTER_MAP = {
        'shu-yi':       'scene-taoyuan.jpg',
        'jianxiong':    'battle-guandu.jpg',
        'fire-trilogy': 'battle-chibi.jpg',
        'wusheng':      'scene-jingzhou.jpg',
        'wolong':       'scene-longzhong.jpg'
    };

    /** 章节区块背景（压暗叠加） */
    window.SECTION_BG_MAP = {
        journeys:   { jpg: 'bg-characters.jpg', focal: 0.50, opacity: 0.32 },
        characters: { jpg: 'bg-characters.jpg', focal: 0.50, opacity: 0.28 },
        cinema:     { jpg: 'bg-cinema.jpg',     focal: 0.42, opacity: 0.35 },
        atlas:      { jpg: 'bg-atlas.jpg',      focal: 0.45, opacity: 0.30 },
        archive:    { jpg: 'bg-archive.jpg',    focal: 0.48, opacity: 0.28 }
    };

    window.SANGUO_SCENES = {
        version: function () { return window.SCENE_VIDEO_VERSION; },

        resolveJourneyScene: function (step) {
            if (!step || step.type !== 'timeline') return null;
            var map = window.JOURNEY_SCENE_MAP || {};
            var entry = map[step.id];
            if (!entry) return null;
            var v = window.SCENE_VIDEO_VERSION;
            var q = v ? ('?v=' + v) : '';
            function assetPath(rel, fallbackDir) {
                if (!rel) return null;
                if (rel.indexOf('assets/') === 0) return rel + q;
                return 'assets/' + fallbackDir + '/' + rel + q;
            }
            var jpg = assetPath(entry.jpg, 'scenes');
            var stem = entry.jpg.replace(/\.jpg$/i, '');
            var mp4 = entry.mp4
                ? assetPath(entry.mp4, 'scenes')
                : assetPath(stem + '-cinema.mp4', 'scenes');
            return {
                jpg: jpg,
                mp4: entry.preferVideo !== false ? mp4 : null,
                focal: entry.focal || 0.42,
                objectPosition: 'center ' + Math.round((entry.focal || 0.42) * 100) + '%'
            };
        },

        resolveSectionBg: function (sectionId) {
            var map = window.SECTION_BG_MAP || {};
            var entry = map[sectionId];
            if (!entry) return null;
            var stem = entry.jpg.replace(/\.jpg$/i, '');
            var v = window.SCENE_VIDEO_VERSION;
            var q = v ? ('?v=' + v) : '';
            return {
                jpg: 'assets/scenes/' + entry.jpg + q,
                mp4: 'assets/scenes/' + stem + '-cinema.mp4' + q,
                focal: entry.focal || 0.45,
                opacity: entry.opacity != null ? entry.opacity : 0.3,
                objectPosition: 'center ' + Math.round((entry.focal || 0.45) * 100) + '%'
            };
        },

        journeyPoster: function (journeyId) {
            var map = window.JOURNEY_POSTER_MAP || {};
            var jpg = map[journeyId];
            if (!jpg) return null;
            var v = window.SCENE_VIDEO_VERSION;
            var q = v ? ('?v=' + v) : '';
            return 'assets/scenes/' + jpg + q;
        }
    };
})();
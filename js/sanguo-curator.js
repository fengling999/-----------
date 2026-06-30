// 三国 AI 策展人 · 三画像 · 专属路径 · 语音导览钩子
(function () {
    'use strict';

    const PERSONAS = {
        student: {
            label: '学生',
            icon: '📚',
            desc: '考点梳理 · 时间线优先 · 正史演义对照',
            paths: [
                { id: 'student-timeline', title: '184—280 考点时间线', desc: '从黄巾起义到西晋统一，按年代梳理必背节点', steps: ['atlas', 'archive-outline', 'characters:zhugeliang'] },
                { id: 'student-compare', title: '演义正史对照课', desc: '关羽、诸葛亮、赤壁：高频考点辨析', steps: ['characters:guanyu', 'characters:zhugeliang', 'cinema:chibi'] },
            ]
        },
        fan: {
            label: '史迷',
            icon: '🏛',
            desc: '史料溯源 · 人物关系 · 战役多视角',
            paths: [
                { id: 'fan-rag', title: '史料深度漫游', desc: '人物卷宗 RAG 对照 + 维基原文 + 故事大纲', steps: ['archive', 'characters:caocao', 'characters:simayi'] },
                { id: 'fan-wars', title: '战争考古路线', desc: '官渡、赤壁、夷陵、合肥：战役影院全览', steps: ['cinema', 'cinema:guandu', 'cinema:chibi', 'cinema:yiling'] },
            ]
        },
        viewer: {
            label: '影迷',
            icon: '🎬',
            desc: '电影化体验 · 策展路径 · 沉浸式音效',
            paths: [
                { id: 'viewer-journey', title: '导演剪辑漫游', desc: '5 条策展路径 + IMAX 战役 + 封面电影', steps: ['journeys', 'cinema', 'characters'] },
                { id: 'viewer-hero', title: '英雄叙事线', desc: '刘备集团命运弧：桃园 → 赤壁 → 夷陵 → 五丈原', steps: ['characters:liubei', 'characters:guanyu', 'characters:zhugeliang', 'cinema:yiling'] },
            ]
        }
    };

    let persona = localStorage.getItem('sanguo-curator-persona') || 'viewer';
    let open = false;

    function scrollTarget(step) {
        const [section, id] = step.split(':');
        if (window.scrollToSection) window.scrollToSection(section);
        if (id) {
            setTimeout(() => {
                if (section === 'characters' && window.openDossier) window.openDossier(id);
                if (section === 'cinema' && window.SANGUO_WAR_CINEMA?.openBattle) window.SANGUO_WAR_CINEMA.openBattle(id);
                const el = document.getElementById(id) || document.querySelector(`[data-id="${id}"]`);
                el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 400);
        }
    }

    async function runPath(path) {
        open = false;
        document.getElementById('curator-panel')?.classList.remove('is-open');
        window.showToast?.(`策展路径：${path.title}`);
        for (let i = 0; i < path.steps.length; i++) {
            scrollTarget(path.steps[i]);
            if (window.SANGUO_IMMERSIVE?.narrate) {
                window.SANGUO_IMMERSIVE.narrate(path.steps[i], i, path.title);
            }
            await new Promise(r => setTimeout(r, i === 0 ? 600 : 1200));
        }
    }

    function renderPaths() {
        const p = PERSONAS[persona];
        return p.paths.map(path => `
            <div class="curator-path-card" data-path-id="${path.id}" role="button" tabindex="0">
                <div class="curator-path-title">${path.title}</div>
                <div class="curator-path-desc">${path.desc}</div>
            </div>`).join('');
    }

    function renderPanel() {
        const p = PERSONAS[persona];
        return `
            <div class="curator-head">
                <h3>三国 AI 策展人</h3>
                <p>${p.icon} ${p.desc}</p>
            </div>
            <div class="curator-personas" role="tablist">
                ${Object.entries(PERSONAS).map(([k, v]) =>
                    `<button type="button" class="curator-persona${k === persona ? ' active' : ''}" data-persona="${k}" role="tab">${v.icon} ${v.label}</button>`
                ).join('')}
            </div>
            <div class="curator-body" id="curator-paths">${renderPaths()}</div>
            <div class="curator-actions">
                <button type="button" class="curator-btn primary" id="curator-voice">语音导览</button>
                <button type="button" class="curator-btn" id="curator-ai-path">AI 定制路径</button>
            </div>`;
    }

    function init() {
        if (document.getElementById('curator-fab')) return;

        const fab = document.createElement('button');
        fab.id = 'curator-fab';
        fab.type = 'button';
        fab.className = 'curator-fab';
        fab.setAttribute('aria-label', 'AI 策展人');
        fab.textContent = '🎭';
        fab.addEventListener('click', toggle);
        document.body.appendChild(fab);

        const panel = document.createElement('div');
        panel.id = 'curator-panel';
        panel.className = 'curator-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', '三国 AI 策展人');
        panel.innerHTML = renderPanel();
        document.body.appendChild(panel);

        panel.addEventListener('click', e => {
            const personaBtn = e.target.closest('[data-persona]');
            if (personaBtn) {
                persona = personaBtn.dataset.persona;
                localStorage.setItem('sanguo-curator-persona', persona);
                panel.innerHTML = renderPanel();
                bindPanel(panel);
                return;
            }
            const card = e.target.closest('[data-path-id]');
            if (card) {
                const path = PERSONAS[persona].paths.find(p => p.id === card.dataset.pathId);
                if (path) runPath(path);
            }
        });

        bindPanel(panel);
    }

    function bindPanel(panel) {
        document.getElementById('curator-voice')?.addEventListener('click', () => {
            if (!window.speechSynthesis) {
                window.showToast?.('当前浏览器不支持语音合成');
                return;
            }
            const p = PERSONAS[persona];
            const u = new SpeechSynthesisUtterance(`欢迎以${p.label}身份漫游命运档案馆。${p.desc}`);
            u.lang = document.documentElement.lang === 'en' ? 'en-US' : 'zh-CN';
            u.rate = 0.92;
            speechSynthesis.cancel();
            speechSynthesis.speak(u);
            window.sanguo_audio?.enable?.();
        });

        document.getElementById('curator-ai-path')?.addEventListener('click', () => {
            const pref = prompt('描述你的偏好（如：想了解赤壁、偏爱蜀汉、时间有限）：', '');
            if (!pref) return;
            window.showToast?.('已记录偏好，打开 AI 顾问可深度定制');
            if (window.aiAskPreset) {
                document.getElementById('ai-panel').style.display = 'flex';
                document.getElementById('ai-input').value =
                    `【${PERSONAS[persona].label}画像】${pref}。请为我规划 4 步专属浏览路径（人物/战役/时间线/资料库）。`;
            }
        });
    }

    function toggle() {
        open = !open;
        const panel = document.getElementById('curator-panel');
        if (panel) panel.classList.toggle('is-open', open);
    }

    window.SANGUO_CURATOR = { init, PERSONAS, runPath, getPersona: () => persona };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
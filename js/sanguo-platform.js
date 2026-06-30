// 世界第一平台层 · 实验室（推演/模拟/API/UGC/教育/文创）
(function () {
    'use strict';

    const BATTLES = {
        chibi: { name: '赤壁之战', base: { wei: 200000, wu: 50000, shu: 20000 }, weather: ['顺风', '逆风', '大雾'], terrain: '水战' },
        guandu: { name: '官渡之战', base: { wei: 70000, qun: 100000 }, weather: ['晴朗', '暴雨'], terrain: '平原' },
        yiling: { name: '夷陵之战', base: { shu: 80000, wu: 60000 }, weather: ['酷暑', '连雨'], terrain: '山地' },
    };

    const FATE_NODES = {
        liubei: [
            { choice: '依附曹操', novel: '暂安荆州，失独立先机', history: '正史刘备曾多次辗转依附，战略弹性大' },
            { choice: '联吴抗曹', novel: '赤壁后三分格局确立', history: '孙刘联盟有史载，荆州归属成隐患' },
            { choice: '东征孙权', novel: '夷陵惨败，蜀汉国运转折', history: '章武二年东征，战略冒险致重大损失' },
        ],
        guanyu: [
            { choice: '北击襄樊', novel: '水淹七军，威震华夏', history: '建安二十四年北伐，实有其事' },
            { choice: '留兵守荆州', novel: '避免吕蒙偷袭', history: '荆州兵力配置为后世争论焦点' },
            { choice: '联刘封驰援', novel: '或解麦城之围', history: '刘封未救，演义与史载均有争议' },
        ],
    };

    let activeTab = 'battle-sim';

    function simBattle() {
        const id = document.getElementById('sim-battle-id')?.value || 'chibi';
        const b = BATTLES[id];
        const weather = document.getElementById('sim-weather')?.value || '顺风';
        const tactic = document.getElementById('sim-tactic')?.value || '火攻';
        const morale = Number(document.getElementById('sim-morale')?.value || 70);

        let outcome = '';
        let boundary = '基于《三国志》《资治通鉴》战役逻辑推演，非确定性预测。';

        if (id === 'chibi') {
            if (tactic === '火攻' && (weather === '顺风' || weather === '大雾')) {
                outcome = '孙刘联军火攻得手概率极高。曹军水军劣势、疫疾与连锁船只因素叠加，符合史实走向。';
            } else if (tactic === '强攻') {
                outcome = '曹军兵力占优，但水战不熟。强攻或僵持，难复演义「一战定鼎」式速胜。';
            } else {
                outcome = '逆风条件下火攻难成。联军需倚赖诱敌与奇袭，胜负悬于指挥与情报。';
            }
        } else if (id === 'guandu') {
            outcome = tactic === '奇袭粮道'
                ? '乌巢奇袭为官渡胜负手。若袁绍粮道受扰，士气崩塌符合史书叙事。'
                : '正面消耗战中袁绍兵力占优，但曹操用谋断粮，仍倾向曹魏获胜。';
        } else {
            outcome = weather === '连雨'
                ? '连雨利于火攻延烧连营。陆逊火攻策略与《三国志》记载方向一致。'
                : '酷暑僵持消耗蜀军士气。吴军守势占优，刘备军后勤压力大。';
        }

        if (morale < 50) outcome += ' 低士气将显著削弱执行力，即使兵力占优亦难挽回。';

        document.getElementById('sim-result').innerHTML = `
            <strong>${b.name}</strong> · ${tactic} · ${weather}<br><br>${outcome}
            <div class="sim-disclaimer">⚠ ${boundary}</div>`;
        window.SANGUO_RAG?.search(b.name).then(entries => {
            if (entries[0]) {
                document.getElementById('sim-result').innerHTML += `<div class="rag-citation" style="margin-top:10px">📎 ${entries[0].citation || entries[0].history}</div>`;
            }
        });
    }

    function simFate() {
        const who = document.getElementById('fate-char')?.value || 'liubei';
        const choice = document.getElementById('fate-choice')?.value || '0';
        const nodes = FATE_NODES[who] || FATE_NODES.liubei;
        const node = nodes[Number(choice)] || nodes[0];
        const d = window.DEMO_DOSSIERS?.[who];
        document.getElementById('fate-result').innerHTML = `
            <strong>${d?.name || who}</strong> · 假设选择：${node.choice}<br><br>
            <span style="color:#d4a86a">演义线：</span>${node.novel}<br>
            <span style="color:#8ec5a0">史实边界：</span>${node.history}
            <div class="sim-disclaimer">⚠ 命运模拟为合规剧情推演，虚构分支已标注史实边界，不构成历史定论。</div>`;
    }

    function submitUgc() {
        const text = document.getElementById('ugc-text')?.value?.trim();
        if (!text || text.length < 20) {
            window.showToast?.('考据内容至少 20 字');
            return;
        }
        const dup = (JSON.parse(localStorage.getItem('sanguo-ugc') || '[]')).some(u => u.text === text);
        if (dup) {
            window.showToast?.('AI 审核：重复提交');
            return;
        }
        const banned = /广告|赌博|色情/i.test(text);
        if (banned) {
            window.showToast?.('AI 审核：内容未通过');
            return;
        }
        const entry = { text, at: new Date().toISOString(), status: 'pending' };
        const list = JSON.parse(localStorage.getItem('sanguo-ugc') || '[]');
        list.unshift(entry);
        localStorage.setItem('sanguo-ugc', JSON.stringify(list.slice(0, 50)));
        document.getElementById('ugc-text').value = '';
        window.showToast?.('考据已提交，待 AI 史实校验');
        renderUgcList();
    }

    function renderUgcList() {
        const el = document.getElementById('ugc-list');
        if (!el) return;
        const list = JSON.parse(localStorage.getItem('sanguo-ugc') || '[]');
        el.innerHTML = list.length
            ? list.slice(0, 5).map(u => `<div style="font-size:12px;padding:8px 0;border-top:1px solid rgba(255,255,255,.06)">${u.text.slice(0, 80)}… <span style="opacity:.4">${u.status}</span></div>`).join('')
            : '<p style="font-size:12px;color:rgba(255,255,255,.4)">暂无用户考据</p>';
    }

    function genLesson() {
        const role = document.getElementById('edu-role')?.value || 'teacher';
        const topic = document.getElementById('edu-topic')?.value || '赤壁之战';
        const out = document.getElementById('edu-output');
        if (role === 'teacher') {
            out.innerHTML = `<strong>教案 · ${topic}</strong><br><br>
                1. 导入（5min）：引用《三国演义》与《三国志》差异提问<br>
                2. 探究（20min）：时间线定位 + 人物动机分析<br>
                3. 对照（15min）：使用本站 RAG 正史演义侧栏<br>
                4. 输出（10min）：学生绘制战役形势简图<br>
                5. 延伸：打开战役影院多视角短片`;
        } else {
            out.innerHTML = `<strong>考点梳理 · ${topic}</strong><br><br>
                · 时间：建安十三年（208）<br>
                · 参战：曹操 vs 孙刘联军<br>
                · 结果：曹操南征失败，三分格局巩固<br>
                · 易错点：火攻主谋（周瑜）vs 借东风（演义）<br>
                · AI 答疑：点击右下角学者顾问深入提问`;
        }
    }

    function genCreative() {
        const type = document.getElementById('creative-type')?.value || 'poster';
        const canvas = document.getElementById('creative-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width, h = canvas.height;
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#1a1510');
        g.addColorStop(1, '#0a0a0a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(197,162,110,0.4)';
        ctx.lineWidth = 2;
        ctx.strokeRect(24, 24, w - 48, h - 48);
        ctx.fillStyle = '#C5A26E';
        ctx.font = 'bold 42px "Source Han Serif SC", serif';
        ctx.textAlign = 'center';
        ctx.fillText('三国演义', w / 2, h * 0.38);
        ctx.font = '18px sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillText(type === 'poster' ? '命运档案馆 · 数字史诗' : '文创书签 · 2026', w / 2, h * 0.48);
        ctx.font = '64px serif';
        ctx.globalAlpha = 0.15;
        ctx.fillText('叁', w / 2, h * 0.72);
        ctx.globalAlpha = 1;
        window.showToast?.('文创预览已生成，可右键保存');
    }

    function tabHtml(id) {
        const tabs = {
            'battle-sim': `<h4 style="color:#C5A26E;margin:0 0 14px;font-size:13px;letter-spacing:.15em">战役推演器</h4>
                <div class="sim-grid">
                    <div class="sim-field"><label>战役</label><select id="sim-battle-id"><option value="chibi">赤壁之战</option><option value="guandu">官渡之战</option><option value="yiling">夷陵之战</option></select></div>
                    <div class="sim-field"><label>天气</label><select id="sim-weather"><option>顺风</option><option>逆风</option><option>大雾</option><option>酷暑</option><option>连雨</option></select></div>
                    <div class="sim-field"><label>战术</label><select id="sim-tactic"><option>火攻</option><option>强攻</option><option>奇袭粮道</option><option>守势</option></select></div>
                    <div class="sim-field"><label>士气</label><input type="range" id="sim-morale" min="20" max="100" value="70"></div>
                </div>
                <button type="button" class="curator-btn primary" style="margin-top:14px" id="sim-run">推演</button>
                <div class="sim-result" id="sim-result">调整参数后点击推演。结果将对照 RAG 史料。</div>`,
            'fate-sim': `<h4 style="color:#C5A26E;margin:0 0 14px;font-size:13px;letter-spacing:.15em">人物命运模拟器</h4>
                <div class="sim-grid">
                    <div class="sim-field"><label>人物</label><select id="fate-char"><option value="liubei">刘备</option><option value="guanyu">关羽</option></select></div>
                    <div class="sim-field"><label>关键选择</label><select id="fate-choice"><option value="0">0</option><option value="1">1</option><option value="2">2</option></select></div>
                </div>
                <button type="button" class="curator-btn primary" style="margin-top:14px" id="fate-run">模拟</button>
                <div class="sim-result" id="fate-result">选择人物与分支，生成合规剧情推演。</div>`,
            'api': `<h4 style="color:#C5A26E;margin:0 0 14px;font-size:13px;letter-spacing:.15em">开放数据 API</h4>
                <div class="api-endpoint"><span>GET</span>data/api/characters.json</div>
                <div class="api-endpoint"><span>GET</span>data/api/battles.json</div>
                <div class="api-endpoint"><span>GET</span>data/api/timeline.json</div>
                <div class="api-endpoint"><span>GET</span>data/api/rag-index.json → data/rag-index.json</div>
                <p style="font-size:12px;color:rgba(255,255,255,.45);line-height:1.6">免费层：只读 JSON · 署名「三国演义命运档案馆」· 商业授权联系 B 端定制</p>
                <button type="button" class="curator-btn" id="api-copy">复制 API 清单</button>`,
            'ugc': `<h4 style="color:#C5A26E;margin:0 0 14px;font-size:13px;letter-spacing:.15em">用户考据提交</h4>
                <div class="ugc-form"><textarea id="ugc-text" placeholder="提交注释或考据（AI 将查重与史实校验）…"></textarea></div>
                <button type="button" class="curator-btn primary" style="margin-top:10px" id="ugc-submit">提交考据</button>
                <div id="ugc-list" style="margin-top:14px"></div>`,
            'edu': `<h4 style="color:#C5A26E;margin:0 0 14px;font-size:13px;letter-spacing:.15em">三国教育工具包</h4>
                <div class="sim-grid">
                    <div class="sim-field"><label>角色</label><select id="edu-role"><option value="teacher">教师</option><option value="student">学生</option></select></div>
                    <div class="sim-field"><label>主题</label><input id="edu-topic" value="赤壁之战" placeholder="战役/人物/专题"></div>
                </div>
                <button type="button" class="curator-btn primary" style="margin-top:14px" id="edu-gen">生成</button>
                <div class="sim-result" id="edu-output">选择角色与主题，生成教案或考点梳理。</div>`,
            'creative': `<h4 style="color:#C5A26E;margin:0 0 14px;font-size:13px;letter-spacing:.15em">文创定制</h4>
                <div class="sim-field" style="max-width:200px;margin-bottom:12px"><label>类型</label><select id="creative-type"><option value="poster">数字海报</option><option value="bookmark">书签</option></select></div>
                <canvas id="creative-canvas" width="540" height="720" style="width:100%;max-width:270px;border-radius:12px;border:1px solid rgba(255,255,255,.1)"></canvas>
                <button type="button" class="curator-btn primary" style="margin-top:12px" id="creative-gen">生成预览</button>`,
        };
        return tabs[id] || '';
    }

    function renderLab() {
        const tabs = ['battle-sim', 'fate-sim', 'api', 'ugc', 'edu', 'creative'];
        return `
            <div class="platform-lab-head">
                <strong style="color:#C5A26E;letter-spacing:.12em;font-size:13px">平台实验室</strong>
                <button type="button" id="platform-lab-close" style="background:none;border:0;color:rgba(255,255,255,.4);font-size:24px;cursor:pointer">×</button>
            </div>
            <div class="platform-lab-tabs">${tabs.map(t =>
                `<button type="button" class="platform-tab${t === activeTab ? ' active' : ''}" data-tab="${t}">${{ 'battle-sim': '战役推演', 'fate-sim': '命运模拟', api: '开放API', ugc: 'UGC考据', edu: '教育工具', creative: '文创' }[t]}</button>`
            ).join('')}</div>
            <div class="platform-lab-body" id="platform-tab-body">${tabHtml(activeTab)}</div>`;
    }

    function bindLab() {
        document.getElementById('platform-lab-close')?.addEventListener('click', closeLab);
        document.querySelectorAll('[data-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
                activeTab = btn.dataset.tab;
                document.getElementById('platform-lab').querySelector('.platform-lab-inner').innerHTML = renderLab();
                bindLab();
            });
        });
        document.getElementById('sim-run')?.addEventListener('click', simBattle);
        document.getElementById('fate-run')?.addEventListener('click', simFate);
        document.getElementById('ugc-submit')?.addEventListener('click', submitUgc);
        document.getElementById('edu-gen')?.addEventListener('click', genLesson);
        document.getElementById('creative-gen')?.addEventListener('click', genCreative);
        document.getElementById('api-copy')?.addEventListener('click', () => {
            const t = 'data/api/characters.json\ndata/api/battles.json\ndata/api/timeline.json';
            navigator.clipboard?.writeText(t).then(() => window.showToast?.('API 路径已复制'));
        });
        if (activeTab === 'ugc') renderUgcList();
        if (activeTab === 'fate-sim') updateFateChoices();
    }

    function updateFateChoices() {
        const who = document.getElementById('fate-char')?.value || 'liubei';
        const sel = document.getElementById('fate-choice');
        if (!sel) return;
        const nodes = FATE_NODES[who] || [];
        sel.innerHTML = nodes.map((n, i) => `<option value="${i}">${n.choice}</option>`).join('');
    }

    function openLab(tab) {
        activeTab = tab || activeTab;
        let lab = document.getElementById('platform-lab');
        if (!lab) {
            lab = document.createElement('div');
            lab.id = 'platform-lab';
            lab.className = 'platform-lab';
            lab.innerHTML = `<div class="platform-lab-inner">${renderLab()}</div>`;
            document.body.appendChild(lab);
            lab.addEventListener('click', e => { if (e.target === lab) closeLab(); });
        } else {
            lab.querySelector('.platform-lab-inner').innerHTML = renderLab();
        }
        lab.classList.add('is-open');
        bindLab();
        document.getElementById('fate-char')?.addEventListener('change', updateFateChoices);
    }

    function closeLab() {
        document.getElementById('platform-lab')?.classList.remove('is-open');
    }

    function initHub() {
        if (document.getElementById('platform-hub-btn')) return;
        const btn = document.createElement('button');
        btn.id = 'platform-hub-btn';
        btn.type = 'button';
        btn.className = 'platform-hub-btn';
        btn.setAttribute('aria-label', '平台实验室');
        btn.textContent = '⚗';
        btn.addEventListener('click', () => openLab('battle-sim'));
        document.body.appendChild(btn);
    }

    function hookDossierRag() {
        const orig = window.openDossier;
        if (typeof orig !== 'function' || orig._ragHooked) return;
        window.openDossier = function (id, ...args) {
            orig(id, ...args);
            setTimeout(() => window.SANGUO_RAG?.mountDossierRag(id), 200);
        };
        window.openDossier._ragHooked = true;
    }

    function init() {
        initHub();
        hookDossierRag();
    }

    window.SANGUO_PLATFORM = { init, openLab, closeLab, simBattle, simFate };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
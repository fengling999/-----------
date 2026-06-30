// 三国演义 · 名言选录（105 条）· 圣旨展厅 UI
(function () {
    'use strict';

    const FACTION_COLOR = {
        '蜀': '#C5A26E',
        '魏': '#8C5A3A',
        '吴': '#2A5F4E',
        '群雄': '#B46E6E',
        '演义': '#7E8AA2',
    };

    const QUOTES = [
        { q: '鞠躬尽瘁，死而后已。', who: '诸葛亮', faction: '蜀', src: '《后出师表》' },
        { q: '非淡泊无以明志，非宁静无以致远。', who: '诸葛亮', faction: '蜀', src: '《诫子书》' },
        { q: '静以修身，俭以养德。', who: '诸葛亮', faction: '蜀', src: '《诫子书》' },
        { q: '此诚危急存亡之秋也。', who: '诸葛亮', faction: '蜀', src: '《出师表》' },
        { q: '受任于败军之际，奉命于危难之间。', who: '诸葛亮', faction: '蜀', src: '《出师表》' },
        { q: '亲贤臣，远小人，此先汉所以兴隆也。', who: '诸葛亮', faction: '蜀', src: '《出师表》' },
        { q: '勤攻吾之阙，则事可定，贼可死，功可跷足而待矣。', who: '诸葛亮', faction: '蜀', src: '《三国志》' },
        { q: '大梦谁先觉，平生我自知。', who: '诸葛亮', faction: '蜀', src: '《三国演义》出场诗' },
        { q: '谋事在人，成事在天，不可强也。', who: '诸葛亮', faction: '蜀', src: '《三国演义》上方谷' },
        { q: '天下大事，分久必合，合久必分。', who: '诸葛亮', faction: '蜀', src: '《三国演义》' },
        { q: '勿以恶小而为之，勿以善小而不为。', who: '刘备', faction: '蜀', src: '《先主遗诏》' },
        { q: '惟贤惟德，能服于人。', who: '刘备', faction: '蜀', src: '《先主遗诏》' },
        { q: '夫济大事必以人为本。', who: '刘备', faction: '蜀', src: '《三国志》当阳' },
        { q: '兄弟如手足，妻子如衣服。', who: '刘备', faction: '蜀', src: '《三国演义》' },
        { q: '操以急，吾以宽；操以暴，吾以仁。每与操反，事乃可成。', who: '刘备', faction: '蜀', src: '《三国志》' },
        { q: '屈身守分，以待天时，不可与命争也。', who: '刘备', faction: '蜀', src: '《三国演义》' },
        { q: '玉可碎而不可改其白，竹可焚而不可毁其节。', who: '关羽', faction: '蜀', src: '《三国演义》' },
        { q: '吾乃关云长也！', who: '关羽', faction: '蜀', src: '《三国演义》' },
        { q: '酒且斟下，某去便来。', who: '关羽', faction: '蜀', src: '《三国演义》温酒斩华雄' },
        { q: '吾观颜良，如插标卖首耳！', who: '关羽', faction: '蜀', src: '《三国演义》白马' },
        { q: '大丈夫终不与老兵同列！', who: '关羽', faction: '蜀', src: '《三国演义》' },
        { q: '上报国家，下安黎庶。', who: '关羽', faction: '蜀', src: '《三国演义》' },
        { q: '我乃燕人张翼德也！谁敢与我决一死战？', who: '张飞', faction: '蜀', src: '《三国演义》长坂桥' },
        { q: '燕人张翼德在此！', who: '张飞', faction: '蜀', src: '《三国演义》' },
        { q: '吾乃常山赵子龙也！', who: '赵云', faction: '蜀', src: '《三国演义》' },
        { q: '子龙一身都是胆也！', who: '刘备', faction: '蜀', src: '《云别传》评赵云' },
        { q: '大丈夫当横行天下，何以遁逃为？', who: '姜维', faction: '蜀', src: '《三国演义》' },
        { q: '吾计不成，乃天命也！', who: '姜维', faction: '蜀', src: '《三国演义》临终' },
        { q: '人若不死终有恨，铁马金戈志未休。', who: '马超', faction: '蜀', src: '后人咏马超' },
        { q: '宁教我负天下人，休教天下人负我。', who: '曹操', faction: '魏', src: '《三国演义》' },
        { q: '老骥伏枥，志在千里；烈士暮年，壮心不已。', who: '曹操', faction: '魏', src: '《龟虽寿》' },
        { q: '神龟虽寿，犹有竟时。', who: '曹操', faction: '魏', src: '《龟虽寿》' },
        { q: '对酒当歌，人生几何。', who: '曹操', faction: '魏', src: '《短歌行》' },
        { q: '何以解忧？唯有杜康。', who: '曹操', faction: '魏', src: '《短歌行》' },
        { q: '青青子衿，悠悠我心。', who: '曹操', faction: '魏', src: '《短歌行》' },
        { q: '月明星稀，乌鹊南飞。', who: '曹操', faction: '魏', src: '《短歌行》' },
        { q: '山不厌高，海不厌深。', who: '曹操', faction: '魏', src: '《短歌行》' },
        { q: '周公吐哺，天下归心。', who: '曹操', faction: '魏', src: '《短歌行》' },
        { q: '譬如朝露，去日苦多。', who: '曹操', faction: '魏', src: '《短歌行》' },
        { q: '东临碣石，以观沧海。', who: '曹操', faction: '魏', src: '《观沧海》' },
        { q: '秋风萧瑟，洪波涌起。', who: '曹操', faction: '魏', src: '《观沧海》' },
        { q: '日月之行，若出其中；星汉灿烂，若出其里。', who: '曹操', faction: '魏', src: '《观沧海》' },
        { q: '今天下英雄，唯使君与操耳！', who: '曹操', faction: '魏', src: '《三国志》青梅煮酒' },
        { q: '夫英雄者，胸怀大志，腹有良谋，有包藏宇宙之机，吞吐天地之志者也。', who: '曹操', faction: '魏', src: '《三国演义》论英雄' },
        { q: '设使国家无有孤，不知当几人称帝，几人称王。', who: '曹操', faction: '魏', src: '《让县自明本志令》' },
        { q: '生子当如孙仲谋！', who: '曹操', faction: '魏', src: '《三国志》濡须' },
        { q: '吾任天下之智力，以道御之，无所不可。', who: '曹操', faction: '魏', src: '《三国志》' },
        { q: '兵贵神速。', who: '郭嘉', faction: '魏', src: '《三国志》征乌桓' },
        { q: '公有十胜，绍有十败，虽兵强，无能为也。', who: '郭嘉', faction: '魏', src: '《三国志》十胜十败' },
        { q: '秉忠贞之诚，守退让之实。', who: '荀彧', faction: '魏', src: '《三国志》' },
        { q: '迟疑不决，后必有悔。', who: '荀彧', faction: '魏', src: '《三国演义》' },
        { q: '吾能料其生，不能料其死也。', who: '司马懿', faction: '魏', src: '《晋书》评诸葛' },
        { q: '鸷鸟将击，必藏其形；猛兽将搏，必匿其爪。', who: '司马懿', faction: '魏', src: '后世托名' },
        { q: '司马昭之心，路人皆知也。', who: '曹髦', faction: '魏', src: '《汉晋春秋》' },
        { q: '本是同根生，相煎何太急。', who: '曹植', faction: '魏', src: '《七步诗》' },
        { q: '煮豆燃豆萁，豆在釜中泣。', who: '曹植', faction: '魏', src: '《七步诗》' },
        { q: '捐躯赴国难，视死忽如归。', who: '曹植', faction: '魏', src: '《白马篇》' },
        { q: '翩若惊鸿，婉若游龙。', who: '曹植', faction: '魏', src: '《洛神赋》' },
        { q: '丈夫志四海，万里犹比邻。', who: '曹植', faction: '魏', src: '《赠白马王彪》' },
        { q: '愿为西南风，长逝入君怀。', who: '曹植', faction: '魏', src: '《七哀诗》' },
        { q: '既生瑜，何生亮！', who: '周瑜', faction: '吴', src: '《三国演义》临终' },
        { q: '丈夫处世兮立功名，立功名兮慰平生。', who: '周瑜', faction: '吴', src: '《三国演义》周郎歌' },
        { q: '曲有误，周郎顾。', who: '周瑜', faction: '吴', src: '《三国志》' },
        { q: '帝王之起，皆有驱除。', who: '鲁肃', faction: '吴', src: '《三国志》榻上策' },
        { q: '士别三日，即更刮目相待。', who: '吕蒙', faction: '吴', src: '《三国志》注引' },
        { q: '卿今者才略，非复吴下阿蒙！', who: '鲁肃', faction: '吴', src: '《三国志》评吕蒙' },
        { q: '令名未著，无以自达。', who: '陆逊', faction: '吴', src: '《三国志》' },
        { q: '锦帆未落，已惊江东。', who: '甘宁', faction: '吴', src: '后人咏甘宁' },
        { q: '但当涉猎，见往事耳。', who: '孙权', faction: '吴', src: '《孙权劝学》' },
        { q: '孤岂欲卿治经为博士邪！', who: '孙权', faction: '吴', src: '《孙权劝学》' },
        { q: '内事不决问张昭，外事不决问周瑜。', who: '孙策', faction: '吴', src: '《三国演义》临终' },
        { q: '父兄之业，吾当继之。', who: '孙策', faction: '吴', src: '《三国演义》' },
        { q: '大丈夫生居天地间，岂能郁郁久居人下！', who: '吕布', faction: '群雄', src: '《三国演义》' },
        { q: '人中吕布，马中赤兔。', who: '群雄', faction: '群雄', src: '《三国演义》谚语' },
        { q: '苍天已死，黄天当立，岁在甲子，天下大吉。', who: '张角', faction: '群雄', src: '太平道口号' },
        { q: '吾为天下计，岂惜小民哉！', who: '董卓', faction: '群雄', src: '《三国演义》' },
        { q: '宁我负人，毋人负我！', who: '曹操', faction: '魏', src: '《魏书》注引' },
        { q: '请出就戮，以明军法。', who: '陈宫', faction: '群雄', src: '《三国演义》白门楼' },
        { q: '为臣不忠，为子不孝，死有余辜。', who: '陈宫', faction: '群雄', src: '《三国演义》' },
        { q: '剑者，短兵也，将以济其穷耳。', who: '袁绍', faction: '群雄', src: '《三国志》' },
        { q: '小时了了，大未必佳。', who: '陈韪', faction: '群雄', src: '《世说新语》评孔融' },
        { q: '覆巢之下，安有完卵？', who: '孔融之子', faction: '群雄', src: '《世说新语》' },
        { q: '贱妾若得与英雄抱恨，死亦瞑目。', who: '貂蝉', faction: '群雄', src: '《三国演义》连环计' },
        { q: '老贼！汝敢欺我！', who: '王允', faction: '群雄', src: '《三国演义》' },
        { q: '鸡肋者，食之无肉，弃之有味。', who: '杨修', faction: '魏', src: '《三国演义》汉中' },
        { q: '一人一口酥。', who: '杨修', faction: '魏', src: '《三国演义》一合酥' },
        { q: '话说天下大势，分久必合，合久必分。', who: '罗贯中', faction: '演义', src: '《三国演义》开篇' },
        { q: '滚滚长江东逝水，浪花淘尽英雄。', who: '杨慎', faction: '演义', src: '《临江仙》卷首词' },
        { q: '是非成败转头空。', who: '杨慎', faction: '演义', src: '《临江仙》' },
        { q: '青山依旧在，几度夕阳红。', who: '杨慎', faction: '演义', src: '《临江仙》' },
        { q: '白发渔樵江渚上，惯看秋月春风。', who: '杨慎', faction: '演义', src: '《临江仙》' },
        { q: '一壶浊酒喜相逢。古今多少事，都付笑谈中。', who: '杨慎', faction: '演义', src: '《临江仙》' },
        { q: '纷纷世事无穷尽，天数茫茫不可逃。', who: '罗贯中', faction: '演义', src: '《三国演义》卷末诗' },
        { q: '鼎足三分已成梦，后人凭吊空牢骚。', who: '罗贯中', faction: '演义', src: '《三国演义》卷末诗' },
        { q: '势利使人争，嗣还自相戕。', who: '王粲', faction: '魏', src: '《七哀诗》' },
        { q: '出门无所见，白骨蔽平原。', who: '王粲', faction: '魏', src: '《七哀诗》' },
        { q: '白骨露于野，千里无鸡鸣。', who: '曹操', faction: '魏', src: '《蒿里行》' },
        { q: '生民百遗一，念之断人肠。', who: '曹操', faction: '魏', src: '《蒿里行》' },
        { q: '青青陵上柏，磊磊涧中石。', who: '演义', faction: '演义', src: '汉末古诗' },
        { q: '良禽择木而栖，贤臣择主而事。', who: '群雄', faction: '群雄', src: '《三国演义》' },
        { q: '良将不怯死以苟免，烈士不毁节以求生。', who: '关羽', faction: '蜀', src: '《三国演义》' },
        { q: '运筹帷幄之中，决胜千里之外。', who: '诸葛亮', faction: '蜀', src: '《三国演义》评语' },
        { q: '万事俱备，只欠东风。', who: '诸葛亮', faction: '蜀', src: '《三国演义》赤壁' },
        { q: '既生瑜，何生亮，天何生我，复何生公瑾。', who: '周瑜', faction: '吴', src: '《三国演义》' },
        { q: '宁为太平犬，莫作乱离人。', who: '演义', faction: '演义', src: '汉末谚语' },
    ];

    QUOTES.faction = FACTION_COLOR;

    const FACTION_ORDER = ['蜀', '魏', '吴', '群雄', '演义'];
    const FACTION_LABEL = { '蜀': '蜀汉', '魏': '曹魏', '吴': '孙吴', '群雄': '群雄', '演义': '演义·诗文' };
    const SPOTLIGHT = [
        '鞠躬尽瘁，死而后已。', '宁教我负天下人，休教天下人负我。',
        '老骥伏枥，志在千里；烈士暮年，壮心不已。', '既生瑜，何生亮！',
        '滚滚长江东逝水，浪花淘尽英雄。', '今天下英雄，唯使君与操耳！',
        '勿以恶小而为之，勿以善小而不为。', '本是同根生，相煎何太急。',
        '话说天下大势，分久必合，合久必分。', '士别三日，即更刮目相待。',
    ];
    const SPOT_DURATION = 7000;

    const WHO_TO_ID = {
        '诸葛亮': 'zhugeliang', '刘备': 'liubei', '关羽': 'guanyu', '张飞': 'zhangfei',
        '赵云': 'zhaoyun', '姜维': 'jiangwei', '马超': 'machao', '曹操': 'caocao',
        '郭嘉': 'guojia', '荀彧': 'xunyu', '司马懿': 'simayi', '曹植': 'caozhi',
        '周瑜': 'zhouyu', '鲁肃': 'lusu', '吕蒙': 'lumeng', '陆逊': 'luxun',
        '甘宁': 'ganning', '孙权': 'sunquan', '孙策': 'sunce', '吕布': 'lubu',
        '张角': 'zhangjiao', '董卓': 'dongzhuo', '陈宫': '群雄', '袁绍': 'yuanshao',
        '貂蝉': 'diaochan', '王允': 'wangyun', '杨修': '群雄',
    };

    let spotIdx = 0;
    let spotTimer = null;
    let spotStart = 0;
    let spotRaf = 0;
    let filterFaction = 'all';
    let viewMode = 'mosaic';
    let searchQuery = '';
    let focusItem = null;

    function esc(s) {
        return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    }

    function highlight(text, q) {
        if (!q) return esc(text);
        const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        return esc(text).replace(re, m => `<mark>${m}</mark>`);
    }

    function filteredList() {
        const q = searchQuery.trim().toLowerCase();
        return QUOTES.filter(item => {
            if (filterFaction !== 'all' && item.faction !== filterFaction) return false;
            if (!q) return true;
            const hay = [item.q, item.who, item.src, item.faction, FACTION_LABEL[item.faction]].join(' ').toLowerCase();
            return hay.includes(q);
        });
    }

    function cardClass(item) {
        const len = item.q.length;
        if (len > 28) return 'quote-card--wide quote-card--tall';
        if (len > 18) return 'quote-card--tall';
        return '';
    }

    function cardHtml(item, idx, showWho) {
        const color = FACTION_COLOR[item.faction] || '#C5A26E';
        const whoLine = showWho ? '' : `<div class="quote-who">
            <span class="quote-who-seal" style="--c:${color}">${esc(item.who[0])}</span>
            <span>${esc(item.who)}</span>
        </div>`;
        return `<figure class="quote-card ${cardClass(item)}" style="--c:${color}" data-idx="${idx}" tabindex="0" role="button" aria-label="查看金句：${esc(item.q)}">
            ${whoLine}
            <blockquote class="quote-text">「${highlight(item.q, searchQuery.trim())}」</blockquote>
            <figcaption class="quote-src">${esc(item.src)}</figcaption>
        </figure>`;
    }

    function updateCounts(list) {
        const persons = new Set(list.map(x => x.who)).size;
        const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        set('quotes-count', list.length);
        set('quotes-persons', persons);
        set('quotes-stat-total', QUOTES.length);
        set('quotes-stat-persons', new Set(QUOTES.map(x => x.who)).size);
        set('quotes-total', QUOTES.length);
    }

    function renderMosaic(list) {
        const grid = document.getElementById('quotes-grid');
        if (!grid) return;
        grid.className = 'quotes-grid quotes-mosaic';
        if (!list.length) {
            grid.innerHTML = '<div class="quotes-empty">未找到匹配的名言，试试其他关键词或阵营。</div>';
            updateCounts(list);
            return;
        }
        const idxMap = list.map(it => QUOTES.indexOf(it));
        grid.innerHTML = list.map((it, i) => cardHtml(it, idxMap[i], false)).join('');
        bindCards(grid);
        updateCounts(list);
    }

    function renderScroll(list) {
        const grid = document.getElementById('quotes-grid');
        if (!grid) return;
        grid.className = 'quotes-grid quotes-scroll-mode';
        if (!list.length) {
            grid.innerHTML = '<div class="quotes-empty">未找到匹配的名言。</div>';
            updateCounts(list);
            return;
        }
        const byPerson = {};
        list.forEach(q => (byPerson[q.who] = byPerson[q.who] || []).push(q));
        const persons = Object.keys(byPerson).sort((a, b) => {
            const fa = byPerson[a][0].faction, fb = byPerson[b][0].faction;
            if (fa !== fb) return FACTION_ORDER.indexOf(fa) - FACTION_ORDER.indexOf(fb);
            return byPerson[b].length - byPerson[a].length;
        });
        grid.innerHTML = persons.map(p => {
            const items = byPerson[p];
            const fac = items[0].faction;
            const color = FACTION_COLOR[fac] || '#C5A26E';
            const cards = items.map(it => {
                const idx = QUOTES.indexOf(it);
                return cardHtml(it, idx, true);
            }).join('');
            return `<section class="qpg" data-faction="${fac}">
                <header class="qpg-head">
                    <span class="qpg-seal" style="--c:${color}">${esc(p[0])}</span>
                    <div class="qpg-id">
                        <div class="qpg-name">${esc(p)}</div>
                        <div class="qpg-meta"><span style="color:${color}">${FACTION_LABEL[fac] || fac}</span> · ${items.length} 句</div>
                    </div>
                </header>
                <div class="qpg-cards">${cards}</div>
            </section>`;
        }).join('');
        bindCards(grid);
        updateCounts(list);
    }

    function render() {
        const list = filteredList();
        if (viewMode === 'scroll') renderScroll(list);
        else renderMosaic(list);
    }

    function bindCards(root) {
        root.querySelectorAll('.quote-card').forEach(card => {
            const open = () => openFocus(parseInt(card.dataset.idx, 10));
            card.addEventListener('click', open);
            card.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
            });
        });
    }

    function currentSpotItem() {
        const q = SPOTLIGHT[spotIdx % SPOTLIGHT.length];
        return QUOTES.find(x => x.q === q) || QUOTES[0];
    }

    function renderSpotlight() {
        const host = document.getElementById('quotes-spotlight');
        if (!host) return;
        const item = currentSpotItem();
        const color = FACTION_COLOR[item.faction] || '#C5A26E';
        host.style.setProperty('--spot-c', color);
        document.getElementById('quotes-theater')?.style.setProperty('--spot-c', color);
        host.classList.remove('is-in');
        void host.offsetWidth;
        const orb = host.querySelector('.quotes-spotlight-orb');
        const orbHtml = orb ? '' : '<div class="quotes-spotlight-orb" aria-hidden="true"></div>';
        host.innerHTML = `${orbHtml}
            <div class="spot-mark">"</div>
            <blockquote class="spot-q">${esc(item.q)}</blockquote>
            <div class="spot-by">
                <span class="spot-seal" style="--c:${color}">${esc(item.who[0])}</span>
                <span class="spot-name">${esc(item.who)}</span>
                <span class="spot-faction" style="--c:${color}">${FACTION_LABEL[item.faction] || item.faction}</span>
                <span class="spot-src">${esc(item.src)}</span>
            </div>`;
        host.classList.add('is-in');
        renderSpotDots();
        spotStart = performance.now();
    }

    function renderSpotDots() {
        const dots = document.getElementById('quotes-spot-dots');
        if (!dots) return;
        dots.innerHTML = SPOTLIGHT.map((_, i) =>
            `<button type="button" class="quotes-dot${i === spotIdx % SPOTLIGHT.length ? ' is-live' : ''}" data-i="${i}" aria-label="金句 ${i + 1}"></button>`
        ).join('');
        dots.querySelectorAll('.quotes-dot').forEach(btn => {
            btn.addEventListener('click', e => {
                e.stopPropagation();
                spotIdx = parseInt(btn.dataset.i, 10);
                renderSpotlight();
                resetSpotTimer();
            });
        });
    }

    function tickProgress(now) {
        const fill = document.getElementById('quotes-progress-fill');
        const pct = Math.min(1, (now - spotStart) / SPOT_DURATION);
        if (fill) fill.style.width = (pct * 100).toFixed(1) + '%';
        if (pct >= 1) { nextSpot(true); return; }
        spotRaf = requestAnimationFrame(tickProgress);
    }

    function resetSpotTimer() {
        cancelAnimationFrame(spotRaf);
        clearInterval(spotTimer);
        spotRaf = requestAnimationFrame(tickProgress);
        spotTimer = setInterval(() => nextSpot(true), SPOT_DURATION);
    }

    function nextSpot(auto) {
        spotIdx = (spotIdx + 1) % SPOTLIGHT.length;
        renderSpotlight();
        if (!auto) resetSpotTimer();
    }

    function prevSpot() {
        spotIdx = (spotIdx - 1 + SPOTLIGHT.length) % SPOTLIGHT.length;
        renderSpotlight();
        resetSpotTimer();
    }

    function randomSpot() {
        let n;
        do { n = Math.floor(Math.random() * SPOTLIGHT.length); } while (n === spotIdx % SPOTLIGHT.length && SPOTLIGHT.length > 1);
        spotIdx = n;
        renderSpotlight();
        resetSpotTimer();
    }

    function copyText(text) {
        const done = () => window.showToast?.('已复制金句');
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(() => {});
        }
    }

    function openFocus(idx) {
        const item = QUOTES[idx];
        if (!item) return;
        focusItem = item;
        const modal = document.getElementById('quote-focus');
        const color = FACTION_COLOR[item.faction] || '#C5A26E';
        modal?.style.setProperty('--focus-c', color);
        const text = document.getElementById('quote-focus-text');
        const meta = document.getElementById('quote-focus-meta');
        const dossierBtn = document.getElementById('quote-focus-dossier');
        if (text) text.textContent = '「' + item.q + '」';
        if (meta) {
            meta.innerHTML = `<span class="spot-seal" style="--c:${color}">${esc(item.who[0])}</span>
                <span>${esc(item.who)}</span>
                <span class="spot-faction" style="--c:${color}">${FACTION_LABEL[item.faction] || item.faction}</span>
                <span>${esc(item.src)}</span>`;
        }
        const charId = WHO_TO_ID[item.who];
        if (dossierBtn) {
            if (charId && window.DEMO_DOSSIERS?.[charId]) {
                dossierBtn.hidden = false;
                dossierBtn.onclick = () => { closeFocus(); window.openDossier?.(charId); };
            } else {
                dossierBtn.hidden = true;
            }
        }
        modal?.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeFocus() {
        document.getElementById('quote-focus')?.classList.add('hidden');
        document.body.style.overflow = '';
        focusItem = null;
    }

    function buildFilters() {
        const bar = document.getElementById('quotes-filter');
        if (!bar) return;
        const factions = ['all'].concat(FACTION_ORDER);
        const label = Object.assign({ all: '全部' }, FACTION_LABEL);
        bar.innerHTML = factions.map((f, i) =>
            `<button type="button" class="quote-filter-btn${i === 0 ? ' active' : ''}" data-f="${f}"
                style="${f !== 'all' ? '--c:' + (FACTION_COLOR[f] || '#C5A26E') : ''}">${label[f]}</button>`
        ).join('');
        bar.addEventListener('click', e => {
            const btn = e.target.closest('.quote-filter-btn');
            if (!btn) return;
            filterFaction = btn.dataset.f;
            bar.querySelectorAll('.quote-filter-btn').forEach(b => b.classList.toggle('active', b === btn));
            render();
        });
    }

    function wireUI() {
        document.getElementById('quotes-prev')?.addEventListener('click', e => { e.stopPropagation(); prevSpot(); });
        document.getElementById('quotes-next')?.addEventListener('click', e => { e.stopPropagation(); nextSpot(false); });
        document.getElementById('quotes-random')?.addEventListener('click', e => { e.stopPropagation(); randomSpot(); });
        document.getElementById('quotes-copy')?.addEventListener('click', e => {
            e.stopPropagation();
            copyText(currentSpotItem().q + ' —— ' + currentSpotItem().who);
        });

        const spot = document.getElementById('quotes-spotlight');
        spot?.addEventListener('click', () => nextSpot(false));
        spot?.addEventListener('keydown', e => {
            if (e.key === 'ArrowRight') { e.preventDefault(); nextSpot(false); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); prevSpot(); }
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFocus(QUOTES.indexOf(currentSpotItem())); }
        });

        document.getElementById('quotes-search')?.addEventListener('input', e => {
            searchQuery = e.target.value;
            render();
        });

        document.querySelectorAll('.quotes-view-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                viewMode = btn.dataset.view;
                document.querySelectorAll('.quotes-view-btn').forEach(b => b.classList.toggle('active', b === btn));
                render();
            });
        });

        document.getElementById('quote-focus-close')?.addEventListener('click', closeFocus);
        document.getElementById('quote-focus-copy')?.addEventListener('click', () => {
            if (focusItem) copyText(focusItem.q + ' —— ' + focusItem.who);
        });
        document.getElementById('quote-focus')?.addEventListener('click', e => {
            if (e.target.classList.contains('quote-focus-scrim')) closeFocus();
        });
        document.addEventListener('keydown', e => {
            if (!document.getElementById('quote-focus')?.classList.contains('hidden') && e.key === 'Escape') closeFocus();
        });
    }

    function init() {
        if (!document.getElementById('quotes-grid')) return;
        buildFilters();
        wireUI();
        render();
        renderSpotlight();
        resetSpotTimer();
    }

    window.SANGUO_QUOTES = QUOTES;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
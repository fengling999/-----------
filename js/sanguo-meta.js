// 人物展示元数据：排序、命运弧线、卡片关键词
window.CHARACTER_ORDER = [
    'zhugeliang', 'liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'machao', 'huangzhong', 'pangtong', 'jiangwei', 'weiyan', 'caocao', 'simayi', 'xunyu', 'guojia', 'zhangliao', 'dianwei', 'xuchu', 'xiahou', 'caopi', 'sunquan', 'zhouyu', 'luxun', 'lumeng', 'lusu', 'ganning', 'taishici', 'sunshangxiang', 'lubu', 'dongzhuo', 'diaochan', 'yuanshao', 'sunjian', 'sunce', 'zhangzhao', 'chengpu', 'huanggai', 'dengai', 'zhonghui', 'xiahouyuan', 'xunyou', 'jiaxu', 'zhanghe', 'xuhuang', 'pangde', 'caoshuang', 'simashi', 'simazhao', 'fazheng', 'liushan', 'yangyi', 'wangyun', 'zhangjiao', 'yuanji', 'mateng', 'caozhi'
];

window.CHARACTER_ARCS = {
    zhugeliang: {
        fateTitle: '知其不可而为之的北伐者',
        keywords: '智谋 · 忠诚 · 北伐',
        arc: [
            { year: '181', event: '生于琅琊，少孤，随叔父避乱' },
            { year: '207', event: '隆中对策，定三分天下之谋' },
            { year: '208', event: '赤壁联盟，借东风助火攻' },
            { year: '223', event: '白帝托孤，辅刘禅理政' },
            { year: '234', event: '病逝五丈原，北伐终结' }
        ]
    },
    liubei: {
        fateTitle: '以仁德争天下的汉室宗亲',
        keywords: '仁德 · 桃园 · 帝业',
        arc: [
            { year: '184', event: '桃园结义，起兵讨黄巾' },
            { year: '207', event: '三顾茅庐，得诸葛亮' },
            { year: '221', event: '成都称帝，国号汉' },
            { year: '222', event: '夷陵大败，元气大伤' },
            { year: '223', event: '白帝托孤，崩于永安' }
        ]
    },
    guanyu: {
        fateTitle: '义绝天下的武圣',
        keywords: '忠义 · 荆州 · 武圣',
        arc: [
            { year: '184', event: '桃园结义，誓同生死' },
            { year: '200', event: '千里走单骑，封金挂印' },
            { year: '219', event: '水淹七军，威震华夏' },
            { year: '219', event: '失荆州，败走麦城' }
        ]
    },
    caocao: {
        fateTitle: '乱世里最清醒的现实主义者',
        keywords: '奸雄 · 诗才 · 北方',
        arc: [
            { year: '184', event: '起兵讨董，踏入乱世' },
            { year: '200', event: '官渡之战，一统北方' },
            { year: '208', event: '赤壁败北，三分格局铸成' },
            { year: '220', event: '病逝洛阳，魏业奠基' }
        ]
    },
    zhouyu: {
        fateTitle: '赤壁火攻的少年都督',
        keywords: '火攻 · 英姿 · 东吴',
        arc: [
            { year: '195', event: '助孙策定江东' },
            { year: '208', event: '赤壁之战，火烧曹军' },
            { year: '210', event: '病逝巴丘，年仅三十六' }
        ]
    },
    lubu: {
        fateTitle: '勇冠三军却无忠义之心的飞将',
        keywords: '勇力 · 反复 · 悲剧',
        arc: [
            { year: '189', event: '认丁原为义父' },
            { year: '192', event: '杀董卓，名震天下' },
            { year: '199', event: '白门楼被擒，殒命' }
        ]
    },
    simayi: {
        fateTitle: '忍辱负重终结曹魏的人',
        keywords: '隐忍 · 权谋 · 晋基',
        arc: [
            { year: '208', event: '出山佐曹，多谋善断' },
            { year: '234', event: '对峙诸葛亮，坚守不战' },
            { year: '249', event: '高平陵之变，独揽大权' }
        ]
    },
    sunquan: {
        fateTitle: '守江东基业的吴大帝',
        keywords: '江东 · 守成 · 火攻',
        arc: [
            { year: '200', event: '十九岁继兄业，统江东' },
            { year: '208', event: '联刘抗曹，赤壁大胜' },
            { year: '229', event: '称帝建业，三国鼎立' }
        ]
    },
    zhaoyun: {
        fateTitle: '一身是胆的常山赵子龙',
        keywords: '救主 · 忠勇 · 五虎',
        arc: [
            { year: '208', event: '长坂坡七进七出救阿斗' },
            { year: '229', event: '封永昌亭侯，蜀汉栋梁' }
        ]
    },
    yuanshao: {
        fateTitle: '四世三公却优柔寡断的盟主',
        keywords: '门阀 · 官渡 · 败亡',
        arc: [
            { year: '190', event: '起兵讨董，推为盟主' },
            { year: '200', event: '官渡大败，北方尽失' },
            { year: '202', event: '病逝，袁氏内部分裂' }
        ]
    },
    guojia: {
        fateTitle: '曹操最锋利的奇谋之刃',
        keywords: '奇谋 · 早逝 · 鬼才',
        arc: [
            { year: '196', event: '归曹操，献奇策' },
            { year: '200', event: '官渡之战，定胜局' },
            { year: '207', event: '北征乌桓后病逝，年三十八' }
        ]
    },
    weiyan: {
        fateTitle: '勇猛善战却刚愎自用的名将',
        keywords: '勇猛 · 汉中 · 悲剧',
        arc: [
            { year: '214', event: '归刘备，守汉中' },
            { year: '234', event: '诸葛亮卒后与杨仪争权被杀' }
        ]
    },
    luxun: {
        fateTitle: '火烧连营的年轻智将',
        keywords: '火攻 · 夷陵 · 东吴',
        arc: [
            { year: '222', event: '夷陵之战，火烧连营' },
            { year: '245', event: '忧愤而卒' }
        ]
    },
    jiangwei: {
        fateTitle: '继承武侯遗志的末代大将',
        keywords: '北伐 · 忠烈 · 复国',
        arc: [
            { year: '228', event: '归蜀，受诸葛亮重用' },
            { year: '234', event: '武侯卒，继北伐大业' },
            { year: '264', event: '蜀亡后不屈而死' }
        ]
    },
    dongzhuo: {
        fateTitle: '专权乱政的西凉军阀',
        keywords: '暴虐 · 废立 · 国贼',
        arc: [
            { year: '189', event: '率军入京，废立天子' },
            { year: '192', event: '被吕布刺杀' }
        ]
    },
    diaochan: {
        fateTitle: '连环计中的乱世红颜',
        keywords: '红颜 · 忠义 · 连环',
        arc: [
            { year: '192', event: '王允连环计，惑董卓吕布' },
            { year: '199', event: '吕布败亡，不知所终' }
        ]
    },
    zhangfei: {
        fateTitle: '声震长坂却死于部下的猛将',
        keywords: '勇武 · 长坂 · 暴烈',
        arc: [
            { year: '184', event: '桃园结义，随刘备起兵' },
            { year: '208', event: '长坂坡一声吼，退曹军' },
            { year: '221', event: '为关羽报仇东征，部将夜刺而亡' }
        ]
    },
    machao: {
        fateTitle: '西凉锦马超的复仇与归附',
        keywords: '西凉 · 复仇 · 五虎',
        arc: [
            { year: '211', event: '父腾被杀，举兵战渭南' },
            { year: '214', event: '归刘备，助取西川' },
            { year: '222', event: '封西乡侯，蜀汉五虎之一' }
        ]
    },
    huangzhong: {
        fateTitle: '老当益壮定军山斩将',
        keywords: '老将 · 定军山 · 五虎',
        arc: [
            { year: '209', event: '归刘备，随军入蜀' },
            { year: '219', event: '定军山斩夏侯渊，立首功' },
            { year: '220', event: '封后将军，五虎上将' }
        ]
    },
    pangtong: {
        fateTitle: '凤雏献计却陨落落凤坡',
        keywords: '凤雏 · 连环 · 早逝',
        arc: [
            { year: '208', event: '献连环计，助赤壁火攻' },
            { year: '214', event: '随刘备入川，献策取雒城' },
            { year: '214', event: '落凤坡中箭，年三十六' }
        ]
    },
    xunyu: {
        fateTitle: '王佐之才与忠汉之心的撕裂',
        keywords: '王佐 · 官渡 · 忠汉',
        arc: [
            { year: '196', event: '劝曹操迎天子，定北方根基' },
            { year: '200', event: '官渡之战，力主坚守定胜局' },
            { year: '212', event: '反对魏公，忧惧而卒' }
        ]
    },
    zhangliao: {
        fateTitle: '合肥八百破十万的威震江东',
        keywords: '合肥 · 威名 · 良将',
        arc: [
            { year: '198', event: '吕布败后归曹操，屡立战功' },
            { year: '215', event: '合肥之战，八百破孙权十万' },
            { year: '222', event: '病逝江都，曹操痛哭' }
        ]
    },
    dianwei: {
        fateTitle: '宛城力战殉主的古之恶来',
        keywords: '护卫 · 宛城 · 壮烈',
        arc: [
            { year: '197', event: '归曹操，任贴身护卫' },
            { year: '197', event: '宛城之战，以一当十力战死' }
        ]
    },
    xiahou: {
        fateTitle: '拔矢啖睛的曹操从弟',
        keywords: '勇猛 · 拔矢 · 元让',
        arc: [
            { year: '190', event: '随曹操起兵讨董' },
            { year: '198', event: '中箭拔矢啖睛，勇冠三军' },
            { year: '220', event: '封侯，曹魏开国功臣' }
        ]
    },
    caopi: {
        fateTitle: '篡汉建魏的文帝与文学家',
        keywords: '篡汉 · 文学 · 典论',
        arc: [
            { year: '220', event: '曹操卒，嗣位魏王' },
            { year: '220', event: '逼汉献帝禅位，建魏称帝' },
            { year: '226', event: '病逝洛阳，文学成就传世' }
        ]
    },
    lumeng: {
        fateTitle: '白衣渡江袭荆州的吴之名将',
        keywords: '白衣 · 荆州 · 刮目',
        arc: [
            { year: '208', event: '赤壁之战，从征立功' },
            { year: '217', event: '发奋读书，士别三日当刮目' },
            { year: '219', event: '白衣渡江，袭荆州斩关羽' }
        ]
    },
    lusu: {
        fateTitle: '力主联刘抗曹的东吴谋主',
        keywords: '联盟 · 荆州 · 鼎足',
        arc: [
            { year: '200', event: '劝孙权鼎足而立，联刘抗曹' },
            { year: '208', event: '赤壁前后，促成孙刘联盟' },
            { year: '217', event: '病逝，东吴失一战略支柱' }
        ]
    },
    ganning: {
        fateTitle: '锦帆贼归吴的江东虎臣',
        keywords: '锦帆 · 夜袭 · 虎臣',
        arc: [
            { year: '200', event: '归孙权，弃盗从戎' },
            { year: '208', event: '赤壁之战，为吴军先锋' },
            { year: '215', event: '合肥夜袭曹营，威名大振' }
        ]
    },
    taishici: {
        fateTitle: '神亭岭独战小霸王的名将',
        keywords: '神亭 · 忠义 · 弓马',
        arc: [
            { year: '194', event: '为母报仇，投奔刘繇' },
            { year: '195', event: '神亭岭独战孙策，名震江东' },
            { year: '206', event: '归孙权，合肥之战后病逝' }
        ]
    },
    sunshangxiang: {
        fateTitle: '乱世联姻中的江东郡主',
        keywords: '联姻 · 荆州 · 郡主',
        arc: [
            { year: '209', event: '孙权以妹嫁刘备，巩固孙刘联盟' },
            { year: '211', event: '随刘备入蜀，荆州局势微妙' },
            { year: '221', event: '夷陵前后，孙刘联盟破裂' }
        ]
    },
    sunjian: {
        fateTitle: '江东猛虎与孙氏基业奠基者',
        keywords: '猛虎 · 玉玺 · 阵亡',
        arc: [
            { year: '190', event: '讨董卓联军先锋，攻入洛阳' }, { year: '191', event: '征刘表于岘山阵亡' }
        ]
    },
    sunce: {
        fateTitle: '六年平定江东的小霸王',
        keywords: '江东 · 伯符 · 早逝',
        arc: [
            { year: '196', event: '孙坚卒，收合旧部开拓江东' }, { year: '200', event: '统一江东六郡，人称小霸王' }, { year: '200', event: '遇刺身亡，年仅二十六' }
        ]
    },
    zhangzhao: {
        fateTitle: '东吴文臣之首的顾命大臣',
        keywords: '托孤 · 文臣 · 子布',
        arc: [
            { year: '200', event: '孙策临终托孤于昭' }, { year: '236', event: '卒，历仕孙权五十余年' }
        ]
    },
    chengpu: {
        fateTitle: '历事三世的江表虎臣',
        keywords: '虎臣 · 赤壁 · 宿将',
        arc: [
            { year: '208', event: '赤壁之战与周瑜共督军' }, { year: '222', event: '讨刘备于夷陵' }
        ]
    },
    huanggai: {
        fateTitle: '赤壁苦肉计的老将',
        keywords: '苦肉 · 火攻 · 老将',
        arc: [
            { year: '208', event: '赤壁之战献苦肉计诈降' }, { year: '208', event: '配合火攻，大败曹操' }
        ]
    },
    dengai: {
        fateTitle: '暗度阴平灭蜀的奇兵',
        keywords: '阴平 · 灭蜀 · 功高',
        arc: [
            { year: '263', event: '偷渡阴平小道，迫刘禅降魏' }, { year: '264', event: '卷入钟会之乱，遇害' }
        ]
    },
    zhonghui: {
        fateTitle: '灭蜀后谋反的野心家',
        keywords: '伐蜀 · 谋反 · 野心',
        arc: [
            { year: '263', event: '都督伐蜀，蜀汉灭亡' }, { year: '264', event: '据蜀谋反，为部将所杀' }
        ]
    },
    xiahouyuan: {
        fateTitle: '定军山陨落的虎步关右',
        keywords: '神速 · 汉中 · 定军山',
        arc: [
            { year: '215', event: '任征西将军，镇守汉中' }, { year: '219', event: '定军山之战，为黄忠所斩' }
        ]
    },
    xunyou: {
        fateTitle: '算无遗策的曹操谋主',
        keywords: '谋主 · 官渡 · 早逝',
        arc: [
            { year: '200', event: '官渡之战献奇谋' }, { year: '214', event: '随征病逝，曹操痛哭' }
        ]
    },
    jiaxu: {
        fateTitle: '乱世中善终的毒士',
        keywords: '毒士 · 宛城 · 善终',
        arc: [
            { year: '197', event: '献计宛城大败曹操' }, { year: '200', event: '降曹献计破袁绍' }, { year: '223', event: '官至太尉，寿终七十七' }
        ]
    },
    zhanghe: {
        fateTitle: '街亭破蜀的巧变名将',
        keywords: '街亭 · 巧变 · 五子',
        arc: [
            { year: '228', event: '街亭之战大破马谡' }, { year: '231', event: '木门道中伏阵亡' }
        ]
    },
    xuhuang: {
        fateTitle: '樊城解围的长驱将军',
        keywords: '樊城 · 破羽 · 五子',
        arc: [
            { year: '219', event: '樊城之战大破关羽' }, { year: '227', event: '病逝，曹魏失一良将' }
        ]
    },
    pangde: {
        fateTitle: '抬棺死战的不屈猛将',
        keywords: '樊城 · 不屈 · 抬棺',
        arc: [
            { year: '219', event: '樊城之战射伤关羽' }, { year: '219', event: '为水所淹，被俘不屈而死' }
        ]
    },
    caoshuang: {
        fateTitle: '高平陵之变被诛的权臣',
        keywords: '专权 · 高平陵 · 败亡',
        arc: [
            { year: '239', event: '与司马懿同辅曹芳' }, { year: '249', event: '高平陵之变，投降后被诛' }
        ]
    },
    simashi: {
        fateTitle: '废帝掌权的晋景帝',
        keywords: '废帝 · 权臣 · 晋基',
        arc: [
            { year: '249', event: '高平陵之变后与父掌权' }, { year: '254', event: '废曹芳立曹髦' }, { year: '255', event: '病逝，追谥景皇帝' }
        ]
    },
    simazhao: {
        fateTitle: '路人皆知的灭蜀权臣',
        keywords: '灭蜀 · 弑君 · 晋王',
        arc: [
            { year: '255', event: '继兄权柄，专擅朝政' }, { year: '263', event: '伐蜀灭蜀汉' }, { year: '265', event: '卒，子司马炎代魏建晋' }
        ]
    },
    fazheng: {
        fateTitle: '助刘备取汉中的内应谋臣',
        keywords: '内应 · 汉中 · 孝直',
        arc: [
            { year: '211', event: '迎刘备入蜀' }, { year: '219', event: '汉中之战献策，蜀军大胜' }, { year: '220', event: '病逝，刘备痛哭' }
        ]
    },
    liushan: {
        fateTitle: '在位四十年的蜀汉后主',
        keywords: '后主 · 降魏 · 安乐',
        arc: [
            { year: '223', event: '十七岁即位，诸葛亮辅政' }, { year: '263', event: '降魏封安乐公' }
        ]
    },
    yangyi: {
        fateTitle: '诸葛亮卒后与魏延争权的长史',
        keywords: '魏延 · 争权 · 长史',
        arc: [
            { year: '234', event: '诸葛亮卒，与魏延争权' }, { year: '234', event: '遣马岱斩魏延，后自杀' }
        ]
    },
    wangyun: {
        fateTitle: '诛杀董卓的汉室忠臣',
        keywords: '诛卓 · 司徒 · 连环',
        arc: [
            { year: '192', event: '与吕布合谋诛董卓' }, { year: '192', event: '李傕反攻长安，遇害' }
        ]
    },
    zhangjiao: {
        fateTitle: '掀起黄巾起义的太平道首领',
        keywords: '黄巾 · 太平 · 起义',
        arc: [
            { year: '184', event: '发动黄巾起义，席卷天下' }, { year: '184', event: '病卒，起义被镇压' }
        ]
    },
    yuanji: {
        fateTitle: '僭号称帝的仲家伪帝',
        keywords: '伪帝 · 仲家 · 败亡',
        arc: [
            { year: '197', event: '于寿春称帝，国号仲家' }, { year: '199', event: '众叛亲离，呕血而死' }
        ]
    },
    mateng: {
        fateTitle: '西凉军阀与马超之父',
        keywords: '西凉 · 伏波 · 马超',
        arc: [
            { year: '200', event: '据凉州割据' }, { year: '211', event: '入朝为官，马超起兵后被诛' }
        ]
    },
    caozhi: {
        fateTitle: '才高八斗的建安才子',
        keywords: '才子 · 七步 · 陈思',
        arc: [
            { year: '220', event: '曹丕即位，与兄争储失败' }, { year: '232', event: '封陈王，郁郁而终' }
        ]
    },
    xuchu: {
        fateTitle: '虎痴裸衣斗马超的曹魏猛将',
        keywords: '虎痴 · 护卫 · 勇力',
        arc: [
            { year: '197', event: '典韦殉职后，接任曹操护卫' },
            { year: '211', event: '渭水之战，裸衣斗马超' },
            { year: '229', event: '病逝，曹魏一代猛将落幕' }
        ]
    }
};

window.CURATED_JOURNEYS = [
    {
        id: 'shu-yi',
        title: '桃园 → 白帝',
        subtitle: '蜀汉忠义线',
        faction: '蜀',
        color: '#8C5A3A',
        duration: '12 幕',
        summary: '从桃园结义到白帝托孤，看蜀汉如何以仁义立国、以忠义维系。',
        steps: [
            { type: 'timeline', id: 'taoyuan', title: '桃园结义', caption: '刘关张誓同生死，蜀汉命运之线开始编织。' },
            { type: 'dossier', id: 'liubei', title: '刘备', caption: '以仁德争天下的汉室宗亲。' },
            { type: 'dossier', id: 'guanyu', title: '关羽', caption: '义绝天下的武圣，蜀汉忠义象征。' },
            { type: 'timeline', id: 'longzhong', title: '隆中对', caption: '诸葛亮定三分天下之谋，刘备得卧龙。' },
            { type: 'dossier', id: 'zhugeliang', title: '诸葛亮', caption: '卧龙出山，蜀汉战略蓝图成形。' },
            { type: 'battle', battleId: 'changban', perspective: 0, title: '长坂坡', caption: '赵云七进七出，忠勇成为史诗母题。' },
            { type: 'timeline', id: 'chibi', title: '赤壁之战', caption: '孙刘联军火攻曹军，三国鼎立格局确立。' },
            { type: 'battle', battleId: 'chibi', perspective: 0, title: '赤壁 · 周瑜视角', caption: '火攻赤壁，少年都督一战定乾坤。' },
            { type: 'timeline', id: 'liubeidi', title: '刘备称帝', caption: '成都称帝，国号汉，正统之争进入新阶段。' },
            { type: 'timeline', id: 'yiling', title: '夷陵之战', caption: '陆逊火烧连营，蜀汉元气大伤。' },
            { type: 'timeline', id: 'baidi', title: '白帝托孤', caption: '刘备崩于白帝城，托孤诸葛亮。' },
            { type: 'dossier', id: 'zhugeliang', title: '诸葛亮 · 托孤', caption: '白帝城受命，蜀汉进入丞相辅政时代。' }
        ]
    },
    {
        id: 'jianxiong',
        title: '奸雄之路',
        subtitle: '曹操权力线',
        faction: '魏',
        color: '#5A6270',
        duration: '9 幕',
        summary: '迎天子、破袁绍、败赤壁、终篡汉——乱世里最清醒的现实主义者。',
        steps: [
            { type: 'dossier', id: 'caocao', title: '曹操', caption: '挟天子以令诸侯，唯才是举，诗才横溢。' },
            { type: 'timeline', id: 'caoyingdi', title: '曹操迎献帝', caption: '迎天子于许都，北方权力结构重塑。' },
            { type: 'timeline', id: 'guandu', title: '官渡之战', caption: '以少胜多，奇袭乌巢，北方一统。' },
            { type: 'battle', battleId: 'guandu', perspective: 0, title: '官渡 · 乌巢奇袭', caption: '官渡之战决定性一击。' },
            { type: 'dossier', id: 'guojia', title: '郭嘉', caption: '曹操最锋利的奇谋之刃，英年早逝。' },
            { type: 'timeline', id: 'chibi', title: '赤壁败北', caption: '北方统一梦碎，三分格局铸成。' },
            { type: 'battle', battleId: 'chibi', perspective: 1, title: '赤壁 · 曹操视角', caption: '败走华容道前的绝望凝视。' },
            { type: 'timeline', id: 'caopichan', title: '曹丕篡汉', caption: '魏代汉立，三国名义格局正式形成。' },
            { type: 'dossier', id: 'caopi', title: '曹丕', caption: '篡汉建魏的文帝，文学与权术并存。' }
        ]
    },
    {
        id: 'fire-trilogy',
        title: '火攻三部曲',
        subtitle: '赤壁 · 夷陵 · 五丈原',
        faction: '吴',
        color: '#2A5F4E',
        duration: '8 幕',
        summary: '三次火攻改写三国命运：赤壁定鼎、夷陵断蜀、五丈原熄北伐。',
        steps: [
            { type: 'timeline', id: 'chibi', title: '赤壁之战', caption: '孙刘联军火烧曹军，三国鼎立奠基。' },
            { type: 'battle', battleId: 'chibi', perspective: 0, title: '赤壁 · 周瑜视角', caption: '东风起，火舌吞没连环战船。' },
            { type: 'battle', battleId: 'chibi', perspective: 2, title: '赤壁 · 草船借箭', caption: '智谋与天时交织的经典一幕。' },
            { type: 'dossier', id: 'zhouyu', title: '周瑜', caption: '赤壁火攻的少年都督。' },
            { type: 'timeline', id: 'yiling', title: '夷陵之战', caption: '陆逊火烧连营七百里，刘备大败。' },
            { type: 'battle', battleId: 'yiling', perspective: 0, title: '夷陵 · 火烧连营', caption: '年轻智将一战终结刘备东征。' },
            { type: 'dossier', id: 'luxun', title: '陆逊', caption: '吴国后期支柱，夷陵之战封神。' },
            { type: 'timeline', id: 'wuzhang', title: '五丈原', caption: '诸葛亮病逝，北伐终结，火攻之后是寂静。' }
        ]
    },
    {
        id: 'wusheng',
        title: '武圣之死',
        subtitle: '荆州 · 麦城',
        faction: '蜀',
        color: '#8C5A3A',
        duration: '7 幕',
        summary: '水淹七军威震华夏，却失荆州、败走麦城——「义」在乱世中的昂贵代价。',
        steps: [
            { type: 'dossier', id: 'guanyu', title: '关羽', caption: '五虎上将之首，义薄云天。' },
            { type: 'timeline', id: 'dingjunshan', title: '定军山', caption: '蜀汉夺取汉中，关羽镇守荆州格局成形。' },
            { type: 'dossier', id: 'zhangfei', title: '张飞', caption: '桃园兄弟，荆州之后同赴东吴报仇。' },
            { type: 'timeline', id: 'jingzhou', title: '荆州归属', caption: '孙刘博弈焦点，鲁肃借荆州埋下祸根。' },
            { type: 'timeline', id: 'guanyu_death', title: '败走麦城', caption: '吕蒙白衣渡江，关羽失荆州，不降而死。' },
            { type: 'dossier', id: 'lumeng', title: '吕蒙', caption: '白衣渡江袭荆州，武圣之死的执行者。' },
            { type: 'dossier', id: 'sunquan', title: '孙权', caption: '袭杀关羽取荆州，孙刘联盟破裂。' }
        ]
    },
    {
        id: 'wolong',
        title: '卧龙未竟',
        subtitle: '北伐 · 五丈原',
        faction: '蜀',
        color: '#C5A26E',
        duration: '8 幕',
        summary: '隆中对定策，出师表明志，六出祁山终老五丈原——知其不可而为之。',
        steps: [
            { type: 'timeline', id: 'longzhong', title: '隆中对', caption: '三分天下之谋，蜀汉战略蓝图。' },
            { type: 'dossier', id: 'zhugeliang', title: '诸葛亮', caption: '卧龙先生，蜀汉丞相。' },
            { type: 'timeline', id: 'baidi', title: '白帝托孤', caption: '受命辅幼主，北伐大业落在肩上。' },
            { type: 'timeline', id: 'chuge', title: '出师表', caption: '「鞠躬尽瘁，死而后已」的士大夫精神。' },
            { type: 'timeline', id: 'jieting', title: '街亭失守', caption: '马谡失街亭，北伐第一次重大挫折。' },
            { type: 'dossier', id: 'jiangwei', title: '姜维', caption: '武侯衣钵传人，继承北伐遗志。' },
            { type: 'timeline', id: 'wuzhang', title: '五丈原', caption: '诸葛亮病逝，北伐终结。' },
            { type: 'timeline', id: 'shuhanmie', title: '蜀汉灭亡', caption: '天不祚汉，姜维力竭，四十年基业终结。' }
        ]
    }
];

window.FACTION_CARD_STYLE = {
    '蜀': { border: '#8C5A3A', grad: 'from-[#8C5A3A]/30' },
    '魏': { border: '#5A6270', grad: 'from-[#5A6270]/30' },
    '吴': { border: '#2A5F4E', grad: 'from-[#2A5F4E]/30' },
    '群雄': { border: '#8C1F1F', grad: 'from-[#8C1F1F]/30' }
};
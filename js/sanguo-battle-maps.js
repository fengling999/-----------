// 三国演义：命运档案馆 — 战役SVG动态地图
// 赤壁之战、官渡之战、夷陵之战 动态SVG战场图

(function () {
    'use strict';

    // ── 赤壁之战 SVG ──────────────────────────────────────────────
    const CHIBI_SVG = `
<svg viewBox="0 0 800 480" xmlns="http://www.w3.org/2000/svg" class="battle-map-svg" role="img" aria-label="赤壁之战战场图">
  <defs>
    <linearGradient id="riverGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1a4060" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#0d2535" stop-opacity="1"/>
    </linearGradient>
    <linearGradient id="fireGrad" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#ff4400"/>
      <stop offset="50%" stop-color="#ff8c00"/>
      <stop offset="100%" stop-color="#ffdd00" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="northShore" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1a1208"/>
      <stop offset="100%" stop-color="#2a1e0c"/>
    </linearGradient>
    <linearGradient id="southShore" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#0c1a10"/>
      <stop offset="100%" stop-color="#142210"/>
    </linearGradient>
    <filter id="fireGlow">
      <feGaussianBlur stdDeviation="4" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="smokeBlur">
      <feGaussianBlur stdDeviation="8"/>
    </filter>
    <clipPath id="mapClip">
      <rect width="800" height="480" rx="16"/>
    </clipPath>
  </defs>

  <g clip-path="url(#mapClip)">
    <!-- 背景 -->
    <rect width="800" height="480" fill="#0A0A0A"/>

    <!-- 北岸（曹营） -->
    <path d="M0,0 L800,0 L800,185 Q700,195 600,188 Q500,180 400,192 Q300,200 200,190 Q100,185 0,195 Z"
          fill="url(#northShore)"/>

    <!-- 长江 -->
    <path d="M0,195 Q200,210 400,205 Q600,200 800,215 L800,295 Q600,285 400,290 Q200,300 0,285 Z"
          fill="url(#riverGrad)"/>

    <!-- 江面波纹动画 -->
    <g opacity="0.3">
      <ellipse cx="200" cy="240" rx="60" ry="8" fill="none" stroke="#4A90D9" stroke-width="1">
        <animate attributeName="rx" values="30;80;30" dur="3s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0.5;0;0.5" dur="3s" repeatCount="indefinite"/>
      </ellipse>
      <ellipse cx="500" cy="252" rx="45" ry="6" fill="none" stroke="#4A90D9" stroke-width="1">
        <animate attributeName="rx" values="20;65;20" dur="3.5s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0.4;0;0.4" dur="3.5s" repeatCount="indefinite"/>
      </ellipse>
    </g>

    <!-- 南岸（孙刘联军） -->
    <path d="M0,295 Q200,305 400,300 Q600,295 800,310 L800,480 L0,480 Z"
          fill="url(#southShore)"/>

    <!-- === 曹营（北岸，东侧）=== -->
    <g class="cao-camp" transform="translate(540,60)">
      <!-- 连环战船（水寨） -->
      <g opacity="0.9">
        <!-- 船1 -->
        <rect x="-15" y="95" width="60" height="18" rx="4" fill="#3a3a3a" stroke="#666" stroke-width="1"/>
        <path d="M-5,95 L15,75 L35,95" fill="#4a4a4a"/>
        <line x1="15" y1="75" x2="15" y2="55" stroke="#888" stroke-width="1.5"/>
        <rect x="5" y="58" width="20" height="12" fill="#5a4040" opacity="0.7"/>
        <!-- 铁链 -->
        <line x1="45" y1="104" x2="110" y2="106" stroke="#8B6914" stroke-width="2" stroke-dasharray="4,2"/>
        <!-- 船2 -->
        <rect x="110" y="97" width="60" height="18" rx="4" fill="#3a3a3a" stroke="#666" stroke-width="1"/>
        <path d="M120,97 L140,77 L160,97" fill="#4a4a4a"/>
        <line x1="140" y1="77" x2="140" y2="57" stroke="#888" stroke-width="1.5"/>
        <rect x="130" y="60" width="20" height="12" fill="#5a4040" opacity="0.7"/>
      </g>
      <!-- 营寨标识 -->
      <rect x="-20" y="30" width="90" height="30" rx="4" fill="#2a1a1a" stroke="#8B4513" stroke-width="1.5"/>
      <text x="25" y="50" text-anchor="middle" fill="#CC6633" font-size="13" font-family="Georgia,serif" font-weight="bold">曹营</text>
      <text x="25" y="20" text-anchor="middle" fill="#888" font-size="9" font-family="system-ui">水寨·连环战舰</text>
      <!-- 兵力标注 -->
      <text x="25" y="8" text-anchor="middle" fill="#666" font-size="8">80万</text>
    </g>

    <!-- 黄盖火船路径 -->
    <g class="fire-boats">
      <!-- 火船轨迹线 -->
      <path d="M280,340 Q350,290 430,260 Q490,240 540,220 Q580,210 620,205"
            fill="none" stroke="#ff6600" stroke-width="2" stroke-dasharray="8,4" opacity="0.6">
        <animate attributeName="stroke-dashoffset" values="0;-200" dur="2s" repeatCount="indefinite"/>
      </path>

      <!-- 火船1 -->
      <g transform="translate(280,340)">
        <animateTransform attributeName="transform" type="translate"
          values="280,340;430,260;540,220" dur="4s" repeatCount="indefinite" calcMode="spline"
          keySplines="0.4,0,0.6,1;0.4,0,0.6,1"/>
        <rect x="-12" y="-6" width="28" height="12" rx="3" fill="#8B3A00"/>
        <path d="M-4,-18 L4,-18 L6,-6 L-6,-6 Z" fill="url(#fireGrad)" opacity="0.9" filter="url(#fireGlow)">
          <animate attributeName="d" values="M-4,-22 L4,-22 L6,-6 L-6,-6 Z;M-6,-26 L6,-26 L7,-6 L-7,-6 Z;M-4,-22 L4,-22 L6,-6 L-6,-6 Z" dur="0.3s" repeatCount="indefinite"/>
        </path>
      </g>

      <!-- 火船2 -->
      <g transform="translate(260,350)">
        <animateTransform attributeName="transform" type="translate"
          values="260,350;410,270;520,230" dur="4.5s" repeatCount="indefinite" calcMode="spline"
          keySplines="0.4,0,0.6,1;0.4,0,0.6,1" begin="0.8s"/>
        <rect x="-12" y="-6" width="28" height="12" rx="3" fill="#8B3A00"/>
        <path d="M-5,-20 L5,-20 L6,-6 L-6,-6 Z" fill="url(#fireGrad)" opacity="0.85" filter="url(#fireGlow)">
          <animate attributeName="d" values="M-5,-20 L5,-20;M-7,-24 L7,-24;M-5,-20 L5,-20" attributeName="d"
            dur="0.4s" repeatCount="indefinite"/>
        </path>
      </g>
    </g>

    <!-- === 曹营大火 === -->
    <g class="cao-fire" transform="translate(520,120)" filter="url(#fireGlow)">
      <!-- 火焰群 -->
      <g>
        <animate attributeName="opacity" values="0;1;1;0.8;1" dur="1.5s" repeatCount="indefinite" begin="3s"/>
        <path d="M20,-30 Q35,-55 25,-70 Q40,-50 50,-30 Q45,-10 30,0 Q15,-10 20,-30Z"
              fill="#ff4400" opacity="0.9">
          <animate attributeName="d" values="M20,-30 Q35,-55 25,-70 Q40,-50 50,-30 Q45,-10 30,0 Q15,-10 20,-30Z;M18,-35 Q38,-62 22,-78 Q42,-56 52,-35 Q47,-12 30,2 Q13,-12 18,-35Z;M20,-30 Q35,-55 25,-70 Q40,-50 50,-30 Q45,-10 30,0 Q15,-10 20,-30Z"
                  dur="0.6s" repeatCount="indefinite"/>
        </path>
        <path d="M5,-20 Q18,-42 10,-58 Q25,-38 32,-20 Q28,-5 15,4 Q3,-5 5,-20Z"
              fill="#ff6600" opacity="0.8">
          <animate attributeName="d" values="M5,-20 Q18,-42 10,-58 Q25,-38 32,-20 Q28,-5 15,4 Q3,-5 5,-20Z;M3,-24 Q20,-48 8,-65 Q28,-42 35,-24 Q30,-7 15,6 Q1,-7 3,-24Z;M5,-20 Q18,-42 10,-58 Q25,-38 32,-20 Q28,-5 15,4 Q3,-5 5,-20Z"
                  dur="0.5s" repeatCount="indefinite" begin="0.1s"/>
        </path>
        <path d="M40,-25 Q50,-44 44,-60 Q56,-42 62,-25 Q58,-8 48,2 Q38,-8 40,-25Z"
              fill="#ff8c00" opacity="0.85">
          <animate attributeName="d" values="M40,-25 Q50,-44 44,-60 Q56,-42 62,-25 Q58,-8 48,2 Q38,-8 40,-25Z;M38,-30 Q52,-50 42,-68 Q58,-48 65,-30 Q61,-10 48,4 Q36,-10 38,-30Z;M40,-25 Q50,-44 44,-60 Q56,-42 62,-25 Q58,-8 48,2 Q38,-8 40,-25Z"
                  dur="0.45s" repeatCount="indefinite" begin="0.2s"/>
        </path>
        <!-- 烟雾 -->
        <ellipse cx="30" cy="-75" rx="25" ry="15" fill="#333" opacity="0.4" filter="url(#smokeBlur)">
          <animate attributeName="cy" values="-75;-110;-75" dur="2s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.4;0.15;0.4" dur="2s" repeatCount="indefinite"/>
          <animate attributeName="rx" values="25;45;25" dur="2s" repeatCount="indefinite"/>
        </ellipse>
      </g>
    </g>

    <!-- === 孙刘联军（南岸）=== -->
    <!-- 周瑜大营 -->
    <g transform="translate(180,340)">
      <rect x="-35" y="-20" width="95" height="32" rx="4" fill="#0c2218" stroke="#2A5F4E" stroke-width="1.5"/>
      <text x="12" y="-2" text-anchor="middle" fill="#4A9E7A" font-size="12" font-family="Georgia,serif" font-weight="bold">周瑜大营</text>
      <text x="12" y="8" text-anchor="middle" fill="#3a7a5a" font-size="9">5万联军</text>
    </g>

    <!-- 黄盖苦肉计标记 -->
    <g transform="translate(160,360)">
      <circle r="6" fill="#2A5F4E" stroke="#4A9E7A" stroke-width="1.5">
        <animate attributeName="r" values="6;9;6" dur="2s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="1;0.6;1" dur="2s" repeatCount="indefinite"/>
      </circle>
      <text x="12" y="4" fill="#4A9E7A" font-size="9">黄盖</text>
    </g>

    <!-- 诸葛亮借东风位置 -->
    <g transform="translate(90,370)">
      <circle r="5" fill="#8C5A3A" stroke="#C5A26E" stroke-width="1.5">
        <animate attributeName="r" values="5;8;5" dur="2.5s" repeatCount="indefinite" begin="0.5s"/>
      </circle>
      <text x="12" y="4" fill="#C5A26E" font-size="9">孔明祭风</text>
    </g>

    <!-- 东风箭头 -->
    <g class="east-wind">
      <path d="M120,280 L300,248 L295,240 L320,248 L295,256 Z" fill="#C5A26E" opacity="0.5">
        <animate attributeName="opacity" values="0.3;0.7;0.3" dur="1.8s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="translate" values="0,0;15,0;0,0" dur="1.8s" repeatCount="indefinite"/>
      </path>
      <text x="165" y="268" fill="#C5A26E" font-size="9" opacity="0.7">东南风</text>
    </g>

    <!-- 刘备大营 -->
    <g transform="translate(80,420)">
      <rect x="-30" y="-18" width="82" height="30" rx="4" fill="#1a0c08" stroke="#8C5A3A" stroke-width="1.5"/>
      <text x="11" y="-1" text-anchor="middle" fill="#C5A26E" font-size="11" font-family="Georgia,serif" font-weight="bold">刘备军</text>
      <text x="11" y="9" text-anchor="middle" fill="#8C5A3A" font-size="9">2万兵力</text>
    </g>

    <!-- 曹操撤退箭头 -->
    <g class="cao-retreat">
      <path d="M620,185 Q700,160 760,120 L755,110 L775,120 L755,130 Z"
            fill="#CC4444" opacity="0.6">
        <animate attributeName="opacity" values="0.4;0.8;0.4" dur="2s" repeatCount="indefinite" begin="4s"/>
      </path>
      <text x="680" y="155" fill="#CC4444" font-size="9" opacity="0.8">曹操败退</text>
    </g>

    <!-- 地名标注 -->
    <text x="400" y="254" text-anchor="middle" fill="#4A90D9" font-size="11" opacity="0.6" font-family="Georgia,serif">长 江</text>
    <text x="400" y="26" text-anchor="middle" fill="#888" font-size="11" font-family="Georgia,serif">赤壁（北岸）</text>
    <text x="400" y="462" text-anchor="middle" fill="#666" font-size="11" font-family="Georgia,serif">乌林（南岸）</text>

    <!-- 标题与图例 -->
    <rect x="10" y="10" width="160" height="70" rx="8" fill="rgba(0,0,0,.7)"/>
    <text x="90" y="30" text-anchor="middle" fill="#C5A26E" font-size="13" font-family="Georgia,serif" font-weight="bold">赤壁之战</text>
    <text x="90" y="45" text-anchor="middle" fill="#888" font-size="9">208 AD · 孙刘联军 vs 曹操</text>
    <circle cx="25" cy="58" r="5" fill="#C5A26E"/>
    <text x="35" y="62" fill="#C5A26E" font-size="9">蜀/吴联军</text>
    <circle cx="100" cy="58" r="5" fill="#7899B4"/>
    <text x="110" y="62" fill="#7899B4" font-size="9">曹魏</text>
    <rect x="20" y="70" width="30" height="6" rx="2" fill="url(#fireGrad)"/>
    <text x="55" y="77" fill="#ff6600" font-size="9">火攻路径</text>
  </g>
</svg>`;

    // ── 官渡之战 SVG ──────────────────────────────────────────────
    const GUANDU_SVG = `
<svg viewBox="0 0 800 480" xmlns="http://www.w3.org/2000/svg" class="battle-map-svg" role="img" aria-label="官渡之战战场图">
  <defs>
    <linearGradient id="guandu-river" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1a3050" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#0d2038" stop-opacity="0.9"/>
    </linearGradient>
    <filter id="arrowGlow2">
      <feGaussianBlur stdDeviation="3" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <clipPath id="guandu-clip"><rect width="800" height="480" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#guandu-clip)">
    <rect width="800" height="480" fill="#0A0A0A"/>

    <!-- 地形 -->
    <path d="M0,0 L800,0 L800,220 Q650,230 500,225 Q350,220 200,228 Q100,230 0,225 Z" fill="#1a1208"/>
    <path d="M0,290 Q200,280 400,285 Q600,290 800,280 L800,480 L0,480 Z" fill="#121a08"/>

    <!-- 官渡河 -->
    <path d="M0,228 Q200,240 400,235 Q600,230 800,240 L800,280 Q600,290 400,285 Q200,280 0,290 Z"
          fill="url(#guandu-river)"/>
    <text x="400" y="262" text-anchor="middle" fill="#4A90D9" font-size="11" opacity="0.6">官 渡</text>

    <!-- 袁绍营（北，兵力标注）-->
    <g transform="translate(200,120)">
      <rect x="-60" y="-25" width="170" height="55" rx="6" fill="#1a1410" stroke="#8B6914" stroke-width="1.5"/>
      <text x="25" y="-5" text-anchor="middle" fill="#D4A820" font-size="13" font-family="Georgia,serif" font-weight="bold">袁绍大营</text>
      <text x="25" y="12" text-anchor="middle" fill="#8B6914" font-size="9">十万大军 · 粮草丰富</text>
      <text x="25" y="25" text-anchor="middle" fill="#666" font-size="9">乌巢粮仓 → 右侧4km</text>
    </g>

    <!-- 乌巢粮仓 -->
    <g transform="translate(420,100)">
      <rect x="-30" y="-20" width="80" height="40" rx="4" fill="#2a1a08" stroke="#8B6914" stroke-width="1"/>
      <text x="10" y="-2" text-anchor="middle" fill="#D4A820" font-size="10">乌巢粮仓</text>
      <text x="10" y="12" text-anchor="middle" fill="#8B6914" font-size="8">袁绍军粮</text>
    </g>

    <!-- 许攸叛逃路径 -->
    <path d="M400,140 Q350,185 300,200" fill="none" stroke="#C5A26E" stroke-width="1.5"
          stroke-dasharray="5,3" opacity="0.7">
      <animate attributeName="stroke-dashoffset" values="0;-60" dur="1.5s" repeatCount="indefinite"/>
    </path>
    <text x="340" y="175" fill="#C5A26E" font-size="9" transform="rotate(-25,340,175)">许攸献计</text>

    <!-- 曹操奇袭乌巢箭头 -->
    <path d="M260,220 Q340,170 410,110" fill="none" stroke="#ff4400" stroke-width="2" marker-end="url(#arrow)">
      <animate attributeName="stroke-dashoffset" values="0;-100" dur="2s" repeatCount="indefinite"/>
    </path>
    <text x="320" y="158" fill="#ff4400" font-size="9" transform="rotate(-50,320,158)">奇袭乌巢</text>

    <!-- 曹操营（南） -->
    <g transform="translate(220,360)">
      <rect x="-55" y="-25" width="150" height="50" rx="6" fill="#0d1a08" stroke="#7899B4" stroke-width="1.5"/>
      <text x="20" y="-4" text-anchor="middle" fill="#7899B4" font-size="13" font-family="Georgia,serif" font-weight="bold">曹操大营</text>
      <text x="20" y="13" text-anchor="middle" fill="#5a7a9a" font-size="9">两万兵力 · 以寡敌众</text>
    </g>

    <!-- 标题 -->
    <rect x="10" y="10" width="155" height="52" rx="8" fill="rgba(0,0,0,.75)"/>
    <text x="82" y="30" text-anchor="middle" fill="#D4A820" font-size="13" font-family="Georgia,serif" font-weight="bold">官渡之战</text>
    <text x="82" y="46" text-anchor="middle" fill="#888" font-size="9">200 AD · 曹操以寡胜众</text>
    <text x="82" y="58" text-anchor="middle" fill="#666" font-size="8">奠定北方统一基础</text>
  </g>
</svg>`;

    // ── 夷陵之战 SVG ──────────────────────────────────────────────
    const YILING_SVG = `
<svg viewBox="0 0 800 480" xmlns="http://www.w3.org/2000/svg" class="battle-map-svg" role="img" aria-label="夷陵之战战场图">
  <defs>
    <linearGradient id="forestFire" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#ff2200"/>
      <stop offset="60%" stop-color="#ff6600"/>
      <stop offset="100%" stop-color="#ffaa00" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="yiling-clip"><rect width="800" height="480" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#yiling-clip)">
    <rect width="800" height="480" fill="#0A0A0A"/>

    <!-- 山地地形 -->
    <path d="M0,0 L100,60 L200,20 L320,80 L450,30 L580,90 L700,40 L800,70 L800,0 Z" fill="#1a1208"/>
    <path d="M0,160 L120,130 L250,150 L380,120 L500,145 L640,118 L760,135 L800,125 L800,480 L0,480 Z" fill="#0c1a08"/>

    <!-- 连营标记（刘备七百里连营） -->
    <g class="liu-camps">
      ${Array.from({length: 7}, (_, i) => `
        <g transform="translate(${80 + i*95},${200 + (i%3)*30})">
          <rect x="-18" y="-12" width="40" height="24" rx="3" fill="#1a0c08" stroke="#8C5A3A" stroke-width="1"/>
          <text x="2" y="4" text-anchor="middle" fill="#C5A26E" font-size="9">蜀营${i+1}</text>
        </g>`).join('')}
    </g>

    <!-- 火攻路径（陆逊） -->
    <g class="lu-xun-fire">
      ${Array.from({length: 7}, (_, i) => `
        <g transform="translate(${80 + i*95},${200 + (i%3)*30})">
          <path d="M0,-30 Q8,-50 3,-62 Q15,-45 18,-30 Q14,-15 7,-8 Q1,-15 0,-30Z"
                fill="url(#forestFire)" opacity="0.85" filter="url(#fireGlow)">
            <animate attributeName="opacity" values="0;0.9;0" dur="${1.2 + i*0.3}s" repeatCount="indefinite" begin="${i*0.4}s"/>
          </path>
        </g>`).join('')}
      <text x="400" y="145" text-anchor="middle" fill="#ff6600" font-size="11" opacity="0.8">陆逊火烧连营七百里</text>
    </g>

    <!-- 陆逊东吴营 -->
    <g transform="translate(650,380)">
      <rect x="-45" y="-22" width="110" height="44" rx="6" fill="#0c1a10" stroke="#2A5F4E" stroke-width="1.5"/>
      <text x="10" y="-3" text-anchor="middle" fill="#4A9E7A" font-size="12" font-family="Georgia,serif" font-weight="bold">陆逊大营</text>
      <text x="10" y="13" text-anchor="middle" fill="#2A5F4E" font-size="9">持守半年·伺机火攻</text>
    </g>

    <!-- 刘备白帝城退路 -->
    <path d="M80,270 Q40,300 20,350 L15,340 L5,360 L25,352" fill="none" stroke="#8C5A3A" stroke-width="2"
          stroke-dasharray="6,3" opacity="0.7">
      <animate attributeName="stroke-dashoffset" values="0;-80" dur="2s" repeatCount="indefinite"/>
    </path>
    <text x="45" y="335" fill="#8C5A3A" font-size="9" transform="rotate(-60,45,335)">败走白帝城</text>

    <!-- 标题 -->
    <rect x="10" y="10" width="155" height="52" rx="8" fill="rgba(0,0,0,.75)"/>
    <text x="82" y="30" text-anchor="middle" fill="#C5A26E" font-size="13" font-family="Georgia,serif" font-weight="bold">夷陵之战</text>
    <text x="82" y="46" text-anchor="middle" fill="#888" font-size="9">222 AD · 陆逊火烧连营</text>
    <text x="82" y="58" text-anchor="middle" fill="#666" font-size="8">蜀汉由盛转衰</text>
  </g>
</svg>`;

    // ── 全局注册 ──────────────────────────────────────────────────
    window.BATTLE_MAPS = {
        chibi: {
            id: 'chibi',
            title: '赤壁之战',
            subtitle: '208 AD · 决定三分天下的天下第一火攻',
            svg: CHIBI_SVG,
            description: '建安十三年，曹操率八十万大军南征，周瑜以火计大破之，奠定三分天下格局。黄盖苦肉计、庞统连环计、孔明借东风，三计连环，成就史诗级战役。'
        },
        guandu: {
            id: 'guandu',
            title: '官渡之战',
            subtitle: '200 AD · 以寡敌众、奠定北方',
            svg: GUANDU_SVG,
            description: '建安五年，曹操以两万兵力对抗袁绍十万大军。许攸叛袁献策，曹操夜袭乌巢焚粮，袁军崩溃，曹操由此一统北方，成就霸业。'
        },
        yiling: {
            id: 'yiling',
            title: '夷陵之战',
            subtitle: '222 AD · 陆逊火烧七百里蜀营',
            svg: YILING_SVG,
            description: '章武元年，刘备为关羽复仇大举伐吴，七百里连营深入敌境。陆逊持守半年，以火攻一举焚毁蜀军连营，刘备败走白帝城，郁郁而终。'
        }
    };

    // 渲染到战役影院的战图面板
    function injectBattleMaps() {
        const battleGroups = document.getElementById('battle-groups');
        if (!battleGroups) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'battle-maps-section mt-12 pt-10 border-t border-white/10';
        wrapper.innerHTML = `
            <div class="mb-6">
                <div class="archive-label mb-1 tracking-[3px]">战役图谱 · 动态战场</div>
                <h4 class="text-2xl heading-serif tracking-[-1px] text-white">动态战场地图</h4>
                <p class="text-sm text-white/50 mt-2">SVG动态演示 · 点击标签切换战役 · 实时动画兵力走势</p>
            </div>
            <div class="flex gap-3 mb-5">
                ${Object.values(window.BATTLE_MAPS).map((m, i) => `
                    <button type="button" data-battle-map="${m.id}"
                        class="battle-map-tab px-5 py-2 text-sm rounded-full border transition
                               ${i === 0 ? 'border-[#C5A26E] bg-[#C5A26E] text-black font-medium' : 'border-white/20 text-white/60 hover:border-[#C5A26E]/40'}"
                    >${m.title}</button>`).join('')}
            </div>
            <div id="battle-map-display" class="rounded-3xl border border-white/10 bg-[#090909] overflow-hidden">
                <div id="battle-map-svg-wrap" class="p-2"></div>
                <div class="px-6 pb-6 pt-2">
                    <div id="battle-map-title" class="text-[#C5A26E] font-semibold heading-serif text-lg"></div>
                    <div id="battle-map-sub" class="text-xs text-white/40 mt-1"></div>
                    <div id="battle-map-desc" class="text-sm text-white/65 mt-3 leading-relaxed max-w-2xl"></div>
                </div>
            </div>`;

        battleGroups.after(wrapper);

        function showMap(id) {
            const map = window.BATTLE_MAPS[id];
            if (!map) return;
            document.getElementById('battle-map-svg-wrap').innerHTML = map.svg;
            document.getElementById('battle-map-title').textContent = map.title;
            document.getElementById('battle-map-sub').textContent = map.subtitle;
            document.getElementById('battle-map-desc').textContent = map.description;
            wrapper.querySelectorAll('[data-battle-map]').forEach(btn => {
                const active = btn.dataset.battleMap === id;
                btn.className = `battle-map-tab px-5 py-2 text-sm rounded-full border transition ${
                    active ? 'border-[#C5A26E] bg-[#C5A26E] text-black font-medium'
                           : 'border-white/20 text-white/60 hover:border-[#C5A26E]/40'}`;
            });
        }

        showMap('chibi');
        wrapper.querySelectorAll('[data-battle-map]').forEach(btn => {
            btn.addEventListener('click', () => showMap(btn.dataset.battleMap));
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(injectBattleMaps, 400));
    } else {
        setTimeout(injectBattleMaps, 400);
    }
})();

// 三国演义：命运档案馆 — 应用层
(function () {
    'use strict';

    let toastTimer;
    let currentFilter = 'all';
    let currentDossierId = null;
    let relationTooltip = null;
    let graphFocusMode = 'all';
    let graphFocusCharacterId = null;
    let graphFocusBattleId = '';
    let graphApi = null;
    let activeJourneyId = null;
    let activeJourneyStep = 0;
    let currentFateCardId = null;

    const FACTION_THEME = { '蜀': 'theme-shu', '魏': 'theme-wei', '吴': 'theme-wu', '群雄': 'theme-qun' };

    function sgIcon(name, sizeClass = '') {
        return `<span class="sg-icon sg-icon-${name}${sizeClass ? ' ' + sizeClass : ''}" aria-hidden="true"></span>`;
    }

    // ── Toast ──
    function showToast(message, duration = 3200) {
        const root = document.getElementById('toast-root');
        if (!root) return;
        clearTimeout(toastTimer);
        root.innerHTML = `<div class="toast-msg">${message}</div>`;
        toastTimer = setTimeout(() => { root.innerHTML = ''; }, duration);
    }
    window.showToast = showToast;

    // ── Hash Router ──
    function parseHash() {
        const h = (location.hash || '').replace(/^#\/?/, '');
        const parts = h.split('/');
        const stepRaw = parts[2];
        const step = stepRaw != null && stepRaw !== '' ? parseInt(stepRaw, 10) : null;
        return { type: parts[0] || '', id: parts[1] || '', step: Number.isFinite(step) ? step : null };
    }

    function setHash(type, id, extra) {
        let next = '';
        if (id) {
            next = `#/${type}/${id}`;
            if (extra != null && extra !== '' && Number(extra) > 0) next += `/${extra}`;
        }
        if (location.hash !== next) history.replaceState(null, '', next || location.pathname);
    }

    function handleHashRoute() {
        const { type, id } = parseHash();
        if (type === 'character' && id) {
            openDossier(id, false);
            return;
        }
        if (type === 'battle' && id) {
            const group = (window.BATTLE_GROUPS || []).find(b => b.id === id);
            if (group && group.perspectives[0]) {
                const p = group.perspectives[0];
                playFullBattleVideo(p.src, p.title);
            }
            scrollToSection('cinema');
            return;
        }
        if (type === 'timeline' && id) {
            scrollToSection('atlas');
            setTimeout(() => openTimelineEvent(id), 300);
            return;
        }
        if (type === 'faction' && id) {
            filterCharacters(id === 'all' ? 'all' : id, true);
            scrollToSection('characters');
            return;
        }
        if (type === 'journey' && id) {
            startJourney(id, false);
            const { step } = parseHash();
            const journey = (window.CURATED_JOURNEYS || []).find(j => j.id === id);
            if (journey && step != null && step >= 0 && step < journey.steps.length) {
                activeJourneyStep = step;
                updateJourneyUI();
            }
        }
    }

    function revealSection(el) {
        if (!el) return;
        el.classList.add('is-visible');
        el.classList.remove('reveal-pending');
    }

    function scrollToSection(id) {
        const el = document.getElementById(id);
        if (!el) return;
        revealSection(el);
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.scrollToSection = scrollToSection;

    // ── Navigation ──
    function initNav() {
        const nav = document.getElementById('nav');
        const sections = ['journeys', 'characters', 'cinema', 'atlas', 'archive'];
        const links = document.querySelectorAll('[data-nav]');

        links.forEach(link => {
            link.addEventListener('click', () => {
                const id = link.dataset.nav;
                if (id) revealSection(document.getElementById(id));
            });
        });

        window.addEventListener('scroll', () => {
            if (nav) nav.classList.toggle('nav-scrolled', window.scrollY > 50);

            let current = '';
            sections.forEach(id => {
                const sec = document.getElementById(id);
                if (sec && sec.getBoundingClientRect().top <= 120) current = id;
            });
            links.forEach(a => {
                a.classList.toggle('active', a.dataset.nav === current);
            });
        }, { passive: true });

        window.addEventListener('hashchange', handleHashRoute);
    }

    function initMobileNav() {
        document.body.classList.add('has-mobile-nav');
    }

    function initMuseumMap() {
        const btn = document.getElementById('museum-map-btn');
        const panel = document.getElementById('museum-map-panel');
        if (!btn || !panel) return;

        const closeMap = () => {
            panel.classList.remove('is-open');
            panel.setAttribute('aria-hidden', 'true');
            releaseMapTrap?.();
            releaseMapTrap = null;
        };
        btn.addEventListener('click', () => {
            panel.classList.add('is-open');
            panel.setAttribute('aria-hidden', 'false');
            releaseMapTrap = trapFocus(panel, closeMap);
        });
        panel.addEventListener('click', (e) => {
            if (e.target === panel || e.target.closest('[data-close-map]')) closeMap();
        });
        panel.querySelectorAll('[data-goto]').forEach(el => {
            el.addEventListener('click', () => {
                panel.classList.remove('is-open');
                scrollToSection(el.dataset.goto);
            });
        });
    }

    function closeGuide() {
        const overlay = document.getElementById('guide-overlay');
        if (!overlay) return;
        overlay.classList.remove('is-open');
        overlay.setAttribute('aria-hidden', 'true');
        releaseGuideTrap?.();
        releaseGuideTrap = null;
        localStorage.setItem('sanguo-guide-seen', '1');
    }

    function initGuide() {
        const key = 'sanguo-guide-seen';
        const overlay = document.getElementById('guide-overlay');
        if (!overlay || localStorage.getItem(key)) return;

        overlay.classList.add('is-open');
        overlay.setAttribute('aria-hidden', 'false');
        releaseGuideTrap = trapFocus(overlay, closeGuide);
        overlay.querySelector('[data-close-guide]')?.addEventListener('click', closeGuide);
    }

    // ── Characters ──
    function filterCharacters(faction, skipHash) {
        currentFilter = faction;
        const cards = document.querySelectorAll('#character-grid > div');
        const buttons = document.querySelectorAll('.filter-btn');
        const searchInput = document.getElementById('char-search');

        buttons.forEach(btn => btn.classList.remove('active', 'border-[#C5A26E]', 'bg-[#C5A26E]', 'text-black'));

        if (faction === 'all') {
            cards.forEach(c => { c.style.display = ''; });
            buttons[0]?.classList.add('active', 'border-[#C5A26E]', 'bg-[#C5A26E]', 'text-black');
        } else {
            cards.forEach(c => {
                c.style.display = (c.dataset.faction === faction) ? '' : 'none';
            });
            const targetBtn = Array.from(buttons).find(b => b.textContent.includes(
                faction === '蜀' ? '蜀汉' : faction === '魏' ? '曹魏' : faction === '吴' ? '东吴' : '群雄'
            ));
            targetBtn?.classList.add('active', 'border-[#C5A26E]', 'bg-[#C5A26E]', 'text-black');
        }
        if (searchInput) searchInput.value = '';
        if (!skipHash && faction !== 'all') setHash('faction', faction);
    }
    window.filterCharacters = filterCharacters;

    function filterFactionAndScroll(faction) {
        filterCharacters(faction, true);
        scrollToSection('characters');
    }
    window.filterFactionAndScroll = filterFactionAndScroll;

    function searchCharacters() {
        const input = (document.getElementById('char-search')?.value || '').toLowerCase().trim();
        const cards = document.querySelectorAll('#character-grid > div');
        cards.forEach(card => {
            const id = (card.getAttribute('onclick') || '').match(/openDossier\('([^']+)'\)/)?.[1];
            const data = id && window.DEMO_DOSSIERS?.[id];
            const haystack = [
                card.textContent,
                data?.name, data?.style, data?.title, data?.quote,
                ...(data?.quotes || [])
            ].filter(Boolean).join(' ').toLowerCase();
            const matchFilter = currentFilter === 'all' || card.dataset.faction === currentFilter;
            card.style.display = (matchFilter && (!input || haystack.includes(input))) ? '' : 'none';
        });
    }
    window.searchCharacters = searchCharacters;

    function getPortraitPaths(id) {
        const pid = (window.PORTRAIT_ALIASES || {})[id] || id;
        const base = `assets/characters/${pid}-main`;
        const v = window.PORTRAIT_VERSION || '';
        const q = v ? `?v=${v}` : '';
        return {
            jpg: `${base}.jpg${q}`,
            webp: `${base}.webp${q}`,
            webp480: `${base}-480w.webp${q}`,
        };
    }

    function getPortraitSrc(id) {
        return getPortraitPaths(id).jpg;
    }

    function portraitMarkup(name, id, opts = {}) {
        const p = getPortraitPaths(id);
        const imgClass = `portrait-unified w-full h-full ${opts.imgExtra || ''}`.trim();
        const frameClass = opts.frameClass || '';
        const ph = opts.placeholder || '肖像待收录';
        const eager = opts.eager ? 'eager' : 'lazy';
        const fetchPri = opts.eager ? ' fetchpriority="high"' : '';
        return `<div class="portrait-frame absolute inset-0 ${frameClass}">
            <picture>
                <source type="image/webp" srcset="${p.webp480} 480w, ${p.webp} 720w" sizes="(max-width:768px) 50vw, 280px">
                <img loading="${eager}" decoding="async"${fetchPri} src="${p.jpg}" alt="${name}" class="${imgClass}"
                     onerror="if(!this.dataset.retried){this.dataset.retried='1';const s=this.src;this.src='';setTimeout(()=>{this.src=s;},400);return;}this.classList.add('is-broken');const ph=this.closest('.portrait-frame')?.querySelector('.portrait-placeholder');if(ph){ph.classList.remove('hidden');ph.classList.add('flex');}">
            </picture>
            <div class="absolute inset-0 hidden items-center justify-center bg-gradient-to-br from-[#C5A26E]/20 to-black portrait-placeholder">
                <div class="text-center text-white/50">${sgIcon('user', 'sg-icon-lg mb-2')}<div class="text-xs tracking-widest">${ph}</div></div>
            </div>
        </div>`;
    }

    function updateSiteStats() {
        const dossiers = window.DEMO_DOSSIERS || {};
        const charCount = Object.keys(dossiers).length;
        const battleCount = (window.BATTLE_GROUPS || []).length;
        const timelineCount = Object.keys(window.TIMELINE_EVENTS || {}).length;
        const journeyCount = (window.CURATED_JOURNEYS || []).length;
        const quoteCount = Object.values(dossiers).reduce((n, d) => {
            const q = (d.quotes || []).length + (d.quote ? 1 : 0);
            return n + q;
        }, 0);

        document.querySelectorAll('[data-stat="characters"]').forEach(el => { el.textContent = String(charCount); });
        document.querySelectorAll('[data-stat="battles"]').forEach(el => { el.textContent = String(battleCount); });
        document.querySelectorAll('[data-stat="timeline"]').forEach(el => { el.textContent = String(timelineCount); });
        document.querySelectorAll('[data-stat="journeys"]').forEach(el => { el.textContent = String(journeyCount); });
        document.querySelectorAll('[data-stat="quotes"]').forEach(el => { el.textContent = String(quoteCount); });
    }

    function trapFocus(container, onEscape) {
        const sel = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
        const nodes = () => [...container.querySelectorAll(sel)].filter(n => !n.disabled && n.offsetParent !== null);
        const onKey = (e) => {
            if (e.key === 'Escape') { onEscape?.(); return; }
            if (e.key !== 'Tab') return;
            const list = nodes();
            if (!list.length) return;
            const first = list[0];
            const last = list[list.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        };
        container.addEventListener('keydown', onKey);
        const first = nodes()[0];
        if (first) setTimeout(() => first.focus(), 50);
        return () => container.removeEventListener('keydown', onKey);
    }

    let releaseDossierTrap = null;
    let releaseGuideTrap = null;
    let releaseMapTrap = null;

    function parseRelationsHtml(relations, faction) {
        if (!relations) return '';
        const colors = window.FACTION_COLORS || {};
        return relations.split('、').map(part => {
            const m = part.match(/^([^（(]+)/);
            const name = m ? m[1].trim() : part.trim();
            const id = (window.NAME_TO_ID || {})[name];
            if (id && window.DEMO_DOSSIERS?.[id]) {
                return `<span class="relation-link" data-dossier="${id}">${part}</span>`;
            }
            return `<span>${part}</span>`;
        }).join('、');
    }

    function bindRelationLinks(container) {
        container.querySelectorAll('[data-dossier]').forEach(el => {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                openDossier(el.dataset.dossier);
            });
        });
    }

    function buildDossierCrossLinks(id) {
        const idx = (window.CHARACTER_INDEX || {})[id];
        if (!idx) return '';
        const timelineHtml = idx.timeline.length ? `
            <div class="mt-8 pt-6 border-t border-white/10">
                <div class="text-xs text-[#C5A26E] tracking-widest mb-3">命运时间线 · 图谱反查</div>
                <div class="flex flex-wrap gap-2">
                    ${idx.timeline.map(t => `<button type="button" data-timeline-jump="${t.eventId}" class="px-3 py-1.5 text-xs rounded-full border border-white/15 hover:bg-white/5 text-white/75">${t.year} · ${t.title}</button>`).join('')}
                </div>
            </div>` : '';
        const battleHtml = idx.battles.length ? `
            <div class="mt-6">
                <div class="text-xs text-[#C5A26E] tracking-widest mb-3">相关战役 · 图谱反查</div>
                <div class="flex flex-wrap gap-2">
                    ${idx.battles.map(b => `<button type="button" data-battle-jump="${b.battleId}" class="px-3 py-1.5 text-xs rounded-full border border-[#C5A26E]/30 hover:bg-[#C5A26E]/10 text-[#C5A26E]">${b.name}</button>`).join('')}
                </div>
            </div>` : '';
        const graphBtn = `<button type="button" data-graph-focus-char="${id}" class="mt-4 px-4 py-2 text-xs rounded-full border border-[#C5A26E]/40 hover:bg-[#C5A26E]/10 text-[#C5A26E]">在关系图中聚焦此人</button>`;
        if (!timelineHtml && !battleHtml) return `<div class="mt-8">${graphBtn}</div>`;
        return timelineHtml + battleHtml + graphBtn;
    }

    function bindDossierCrossLinks(container) {
        container.querySelectorAll('[data-timeline-jump]').forEach(btn => {
            btn.addEventListener('click', () => {
                closeDossier();
                scrollToSection('atlas');
                setTimeout(() => openTimelineEvent(btn.dataset.timelineJump), 350);
            });
        });
        container.querySelectorAll('[data-battle-jump]').forEach(btn => {
            btn.addEventListener('click', () => {
                closeDossier();
                scrollToSection('cinema');
                setHash('battle', btn.dataset.battleJump);
            });
        });
        container.querySelectorAll('[data-graph-focus-char]').forEach(btn => {
            btn.addEventListener('click', () => {
                focusGraphOnCharacter(btn.dataset.graphFocusChar);
                closeDossier();
                scrollToSection('atlas');
            });
        });
    }

    function clearTimelineHighlight() {
        document.querySelectorAll('.timeline-card').forEach(c => {
            c.classList.remove('timeline-char-highlight', 'timeline-char-active');
        });
    }

    function highlightTimelineForCharacter(id) {
        clearTimelineHighlight();
        const idx = (window.CHARACTER_INDEX || {})[id];
        if (!idx) return;
        const eventIds = new Set(idx.timeline.map(t => t.eventId));
        const { birth, death } = idx.life || {};
        document.querySelectorAll('.timeline-card').forEach(card => {
            const eid = card.dataset.event;
            const ev = (window.TIMELINE_EVENTS || {})[eid];
            if (!ev) return;
            const year = parseInt(ev.year, 10);
            let on = eventIds.has(eid);
            if (!on && !Number.isNaN(year)) {
                if (birth != null && death != null) on = year >= birth && year <= death;
                else if (birth != null) on = year >= birth;
                else if (death != null) on = year <= death;
            }
            if (on) card.classList.add('timeline-char-highlight');
        });
    }

    function focusGraphOnCharacter(id) {
        graphFocusCharacterId = id;
        graphFocusMode = 'character';
        graphFocusBattleId = '';
        const battleSelect = document.getElementById('graph-battle-filter');
        if (battleSelect) battleSelect.value = '';
        document.querySelectorAll('.graph-focus-btn').forEach(btn => {
            const on = btn.dataset.graphFocus === 'character';
            btn.classList.toggle('active', on);
            btn.classList.toggle('border-[#C5A26E]', on);
            btn.classList.toggle('text-[#C5A26E]', on);
        });
        graphApi?.applyFilters?.();
        showToast(`关系图已聚焦：${window.DEMO_DOSSIERS?.[id]?.name || id}`);
    }
    window.focusGraphOnCharacter = focusGraphOnCharacter;

    const STEP_TYPE_LABEL = { timeline: '命运时间线', dossier: '人物档案', battle: '战役影像', interlude: '幕间旁白' };

    function renderJourneyCards() {
        const root = document.getElementById('journey-cards');
        const journeys = window.CURATED_JOURNEYS || [];
        if (!root || !journeys.length) return;
        root.innerHTML = journeys.map(j => {
            const poster = window.SANGUO_SCENES?.journeyPoster?.(j.id) || '';
            const posterBlock = poster
                ? `<div class="journey-card-poster relative -mx-6 -mt-6 mb-4 h-36 overflow-hidden rounded-t-2xl">
                    <img src="${poster}" alt="" class="absolute inset-0 w-full h-full object-cover" loading="lazy" decoding="async"
                         style="object-position:center 42%;filter:contrast(1.05) saturate(1.1) brightness(0.92)">
                    <div class="absolute inset-0 bg-gradient-to-t from-[#0C0C0C] via-[#0C0C0C]/40 to-transparent"></div>
                   </div>`
                : '';
            return `
            <button type="button" data-journey="${j.id}" class="journey-card text-left rounded-2xl border border-white/10 bg-[#0C0C0C] p-6 hover:border-[#C5A26E]/40 transition group overflow-hidden">
                ${posterBlock}
                <div class="flex items-center gap-2 mb-3">
                    <span class="text-[10px] px-2 py-0.5 rounded-full border" style="border-color:${j.color};color:${j.color}">${j.faction}</span>
                    <span class="text-[10px] text-white/35">${j.duration}</span>
                </div>
                <div class="text-lg font-semibold text-white group-hover:text-[#C5A26E] transition">${j.title}</div>
                <div class="text-xs text-[#C5A26E]/80 mt-1">${j.subtitle}</div>
                <div class="text-sm text-white/55 mt-3 leading-relaxed line-clamp-2">${j.summary}</div>
                <div class="mt-4 text-xs text-[#C5A26E] tracking-widest">开始漫游 →</div>
            </button>`;
        }).join('');
        root.querySelectorAll('[data-journey]').forEach(btn => {
            btn.addEventListener('click', () => startJourney(btn.dataset.journey));
        });
    }

    function getJourney() {
        return (window.CURATED_JOURNEYS || []).find(j => j.id === activeJourneyId);
    }

    function updateJourneyUI() {
        const journey = getJourney();
        const player = document.getElementById('journey-player');
        if (!journey || !player) return;
        const step = journey.steps[activeJourneyStep];
        const total = journey.steps.length;
        const pct = ((activeJourneyStep + 1) / total) * 100;
        const nextStep = journey.steps[activeJourneyStep + 1];

        document.getElementById('journey-player-label').textContent = journey.subtitle;
        document.getElementById('journey-player-title').textContent = journey.title;
        document.getElementById('journey-player-progress-text').textContent = `第 ${activeJourneyStep + 1} / ${total} 幕`;
        document.getElementById('journey-progress-fill').style.width = pct + '%';
        document.getElementById('journey-scene-code').textContent = `SCENE ${String(activeJourneyStep + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
        document.getElementById('journey-step-type').textContent = STEP_TYPE_LABEL[step.type] || step.type;
        document.getElementById('journey-step-title').textContent = step.title || '';
        document.getElementById('journey-step-caption').textContent = step.caption || '';
        document.getElementById('journey-next-preview').textContent = nextStep ? `下一幕 · ${nextStep.title}` : '终幕 · 这条命运线已抵达结尾';
        document.getElementById('journey-prev').disabled = activeJourneyStep <= 0;
        document.getElementById('journey-next').disabled = activeJourneyStep >= total - 1;
        if (activeJourneyId) setHash('journey', activeJourneyId, activeJourneyStep);
    }

    function playJourneyStep() {
        const journey = getJourney();
        if (!journey) return;
        const step = journey.steps[activeJourneyStep];
        if (!step) return;

        if (step.type === 'timeline') {
            scrollToSection('atlas');
            setTimeout(() => openTimelineEvent(step.id), 350);
        } else if (step.type === 'dossier') {
            scrollToSection('characters');
            setTimeout(() => openDossier(step.id), 200);
        } else if (step.type === 'battle') {
            const group = (window.BATTLE_GROUPS || []).find(b => b.id === step.battleId);
            const p = group?.perspectives?.[step.perspective || 0];
            if (p) {
                scrollToSection('cinema');
                setTimeout(() => playFullBattleVideo(p.src, p.title), 200);
            } else showToast('战役影像暂未收录');
        }
    }

    function startJourney(id, updateHash = true) {
        const journey = (window.CURATED_JOURNEYS || []).find(j => j.id === id);
        if (!journey) return;
        activeJourneyId = id;
        activeJourneyStep = 0;
        if (updateHash) setHash('journey', id);
        const player = document.getElementById('journey-player');
        player?.classList.remove('hidden');
        document.body.classList.add('journey-active');
        updateJourneyUI();
        scrollToSection('journeys');
        showToast(`开始漫游：${journey.title}`);
    }
    window.startJourney = startJourney;

    function closeJourneyPlayer() {
        activeJourneyId = null;
        activeJourneyStep = 0;
        document.getElementById('journey-player')?.classList.add('hidden');
        document.body.classList.remove('journey-active');
        document.body.classList.remove('journey-cinema-active');
        if (location.hash.startsWith('#/journey/')) history.replaceState(null, '', location.pathname);
    }

    function initJourneyPlayer() {
        document.getElementById('journey-player-close')?.addEventListener('click', closeJourneyPlayer);
        document.getElementById('journey-prev')?.addEventListener('click', () => {
            if (activeJourneyStep > 0) { activeJourneyStep--; updateJourneyUI(); }
        });
        document.getElementById('journey-next')?.addEventListener('click', () => {
            const j = getJourney();
            if (j && activeJourneyStep < j.steps.length - 1) { activeJourneyStep++; updateJourneyUI(); }
        });
        document.getElementById('journey-play')?.addEventListener('click', playJourneyStep);
        document.getElementById('journey-cinema-toggle')?.addEventListener('click', () => {
            document.body.classList.toggle('journey-cinema-active');
            const on = document.body.classList.contains('journey-cinema-active');
            document.getElementById('journey-cinema-toggle').textContent = on ? '退出导演模式' : '导演模式';
        });
    }

    function renderDossierMiniGraph(id) {
        const canvas = document.getElementById('dossier-mini-graph');
        const graph = window.RELATION_GRAPH;
        if (!canvas || !graph) return;

        const focus = window.SANGUO_SCHEMA?.getCharacterGraphFocus?.(id, 1);
        if (!focus) return;
        const center = focus.nodes.find(n => n.id === id);
        if (!center) return;
        const neighbors = focus.nodes.filter(n => n.id !== id);
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const size = canvas.clientWidth || 200;
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2, cy = size / 2;
        const fcolors = { '蜀': '#8C5A3A', '魏': '#5A6270', '吴': '#2A5F4E', '群雄': '#8C1F1F' };
        const r = size * 0.32;

        focus.edges.forEach(e => {
            if (e.from !== id && e.to !== id) return;
            const otherId = e.from === id ? e.to : e.from;
            const idx = neighbors.findIndex(n => n.id === otherId);
            if (idx < 0) return;
            const angle = (idx / neighbors.length) * Math.PI * 2 - Math.PI / 2;
            const nx = cx + Math.cos(angle) * r;
            const ny = cy + Math.sin(angle) * r;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(nx, ny);
            ctx.strokeStyle = 'rgba(197,162,110,0.35)';
            ctx.lineWidth = 1;
            ctx.stroke();
        });

        neighbors.forEach((n, i) => {
            const angle = (i / neighbors.length) * Math.PI * 2 - Math.PI / 2;
            const nx = cx + Math.cos(angle) * r;
            const ny = cy + Math.sin(angle) * r;
            ctx.beginPath();
            ctx.arc(nx, ny, 10, 0, Math.PI * 2);
            ctx.fillStyle = fcolors[n.faction] || '#444';
            ctx.fill();
            ctx.fillStyle = '#ccc';
            ctx.font = '9px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(n.name.length > 2 ? n.name.slice(-2) : n.name, nx, ny + 3);
        });

        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fillStyle = fcolors[center.faction] || '#C5A26E';
        ctx.fill();
        ctx.strokeStyle = '#D4B88A';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(center.name.length > 2 ? center.name.slice(0, 2) : center.name, cx, cy + 3);
    }

    function renderStatsBars(stats) {
        if (!stats) return '';
        const keys = ['智', '武', '义', '权', '谋'];
        const bars = keys.filter(k => stats[k] != null).map(k => {
            const v = Math.min(100, Math.max(0, stats[k]));
            return `<div class="dossier-stat-row"><span class="dossier-stat-label">${k}</span><div class="dossier-stat-track"><div class="dossier-stat-fill" style="width:${v}%"></div></div><span class="dossier-stat-val">${v}</span></div>`;
        }).join('');
        if (!bars) return '';
        return `<div class="mt-6 pt-5 border-t border-white/10"><div class="text-xs text-[#C5A26E] tracking-widest mb-3">能力雷达 · 档案馆评估</div><div class="space-y-2">${bars}</div></div>`;
    }

    function renderCredibilityBadges(merged) {
        const n = merged.novelVsHistory?.length || 0;
        return `<div class="flex flex-wrap gap-2 mt-3 dossier-credibility">
            <span class="cred-badge cred-history">三国志·维基可考</span>
            ${n ? `<span class="cred-badge cred-novel">演义对照 ${n} 条</span>` : ''}
            ${merged.nolanPerspective ? '<span class="cred-badge cred-nolan">诺兰视角</span>' : ''}
        </div>`;
    }

    function initDossierCompareTabs(container) {
        const tabs = container.querySelectorAll('[data-compare-tab]');
        const panels = container.querySelectorAll('[data-compare-panel]');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const mode = tab.dataset.compareTab;
                tabs.forEach(t => {
                    const on = t === tab;
                    t.classList.toggle('active', on);
                    t.classList.toggle('border-[#C5A26E]', on);
                    t.classList.toggle('bg-[#C5A26E]', on);
                    t.classList.toggle('text-black', on);
                });
                container.querySelectorAll('.dossier-compare-cols').forEach(cols => {
                    cols.classList.toggle('dossier-compare-single', mode !== 'split');
                });
                panels.forEach(p => {
                    const show = mode === 'split' || p.dataset.comparePanel === mode;
                    p.classList.toggle('hidden', !show);
                });
            });
        });
    }

    function openDossier(id, updateHash = true) {
        try {
            const modal = document.getElementById('dossier-modal');
            const content = document.getElementById('dossier-content');
            if (!window.DEMO_DOSSIERS) {
                showToast('人物数据尚未加载');
                return;
            }
                const data = DEMO_DOSSIERS[id];
                if (!data) {
                    showToast(`此人物档案暂未收录（已收录 ${Object.keys(DEMO_DOSSIERS).length} 位）`);
                    return;
                }
                const meta = (window.CHARACTER_ARCS || {})[id] || {};
                const merged = { ...data, ...meta, arc: meta.arc || data.arc || [] };
                currentDossierId = id;
                if (updateHash) setHash('character', id);

                const displayBio = merged.fullBio || merged.bio;
                const arc = merged.arc || [];
            const arcHtml = arc.length ? `
                <div class="mt-8">
                    <div class="archive-label mb-4">人物弧线</div>
                    <div class="space-y-2">
                        ${arc.map(a => `<div class="flex gap-3 text-sm"><span class="text-[#C5A26E]/70 shrink-0 w-16">${a.year}</span><span class="text-white/75">${a.event}</span></div>`).join('')}
                    </div>
                </div>` : '';

            content.innerHTML = `
                <div class="p-6 md:p-8 lg:p-10 dossier-body">
                    <div class="flex justify-between items-start mb-6">
                        <div>
                            <div class="text-xs tracking-widest text-white/40 mb-2">命运档案 · ${merged.faction}</div>
                            <div class="flex items-center gap-x-3 flex-wrap">
                                <div>
                                    <div class="text-3xl md:text-4xl lg:text-[2.75rem] heading-serif tracking-[-1.5px]">${merged.name}</div>
                                    <div class="text-lg md:text-xl text-[#C5A26E] -mt-0.5">${merged.style}</div>
                                </div>
                                <div class="px-3 py-1 rounded-full text-xs border self-start mt-2" style="border-color:#C5A26E;color:#C5A26E">${merged.faction}</div>
                            </div>
                            <div class="mt-1.5 text-base md:text-lg text-white/70">${merged.title}</div>
                            ${merged.fateTitle ? `<div class="mt-1.5 text-sm text-[#C5A26E]/80 italic">${merged.fateTitle}</div>` : ''}
                            ${renderCredibilityBadges(merged)}
                        </div>
                        <button type="button" onclick="closeDossier()" aria-label="关闭" class="text-3xl leading-none text-white/30 hover:text-white/60 shrink-0 ml-4">×</button>
                    </div>
                    <div class="grid md:grid-cols-5 gap-x-6 gap-y-6">
                        <div class="md:col-span-2">
                            <div class="aspect-[3/3.5] max-h-[280px] md:max-h-none bg-[#111] rounded-2xl border border-[#C5A26E]/20 overflow-hidden relative">
                                ${portraitMarkup(merged.name, id, { placeholder: '肖像档案', imgExtra: 'group-hover:scale-105 transition-transform duration-700' })}
                            </div>
                            <div class="mt-3 text-center text-sm text-[#C5A26E]">${merged.years}</div>
                        </div>
                        <div class="md:col-span-3">
                            <div class="epigraph mb-5 dossier-quote">${merged.quote}</div>
                            <div class="text-[#C9C3B4] leading-relaxed text-sm md:text-[15px] dossier-bio">${displayBio}</div>
                            <div class="mt-8 pt-6 border-t border-white/10">
                                <div class="text-xs text-[#C5A26E] tracking-widest mb-3">关键关系</div>
                                <div class="text-sm text-white/80" id="dossier-relations"></div>
                            </div>
                            <div class="mt-6 pt-4 border-t border-white/10">
                                <div class="text-xs text-[#C5A26E] tracking-widest mb-2">关系迷你图 · 1-hop</div>
                                <canvas id="dossier-mini-graph" class="dossier-mini-graph" width="200" height="200" aria-label="人物关系迷你图"></canvas>
                            </div>
                            ${renderStatsBars(merged.stats)}
                        </div>
                    </div>
                    ${arcHtml}
                    ${merged.novelVsHistory?.length ? `
                    <div class="mt-12" id="dossier-compare-root">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <div class="archive-label">演义 vs 正史 · 对照面板</div>
                            <div class="flex gap-2">
                                <button type="button" data-compare-tab="split" class="dossier-compare-tab active px-3 py-1 text-xs rounded-full border border-[#C5A26E] bg-[#C5A26E] text-black">对照</button>
                                <button type="button" data-compare-tab="novel" class="dossier-compare-tab px-3 py-1 text-xs rounded-full border border-white/20 text-white/60">演义</button>
                                <button type="button" data-compare-tab="history" class="dossier-compare-tab px-3 py-1 text-xs rounded-full border border-white/20 text-white/60">正史</button>
                            </div>
                        </div>
                        <div class="space-y-3 text-sm dossier-compare-list">
                            ${merged.novelVsHistory.map((item, i) => `
                                <div class="dossier-compare-card bg-[#111] p-5 rounded-2xl border-l-4 border-[#C5A26E]/60">
                                    <div class="dossier-compare-topic font-medium text-[#C5A26E] mb-3">${item.item}</div>
                                    <div class="dossier-compare-cols grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                                        <div data-compare-panel="novel" class="dossier-compare-novel text-white/70"><span class="dossier-compare-label">演义</span>${item.novel}</div>
                                        <div data-compare-panel="history" class="dossier-compare-history text-white/70"><span class="dossier-compare-label">正史</span>${item.history}</div>
                                    </div>
                                </div>`).join('')}
                        </div>
                    </div>` : ''}
                    ${merged.quotes?.length ? `
                    <div class="mt-10">
                        <div class="archive-label mb-4">标志性名言</div>
                        <div class="space-y-2">${merged.quotes.map(q => `<div class="px-6 py-4 bg-[#111] rounded-2xl text-[#D4C9AF] text-sm">「 ${q} 」</div>`).join('')}</div>
                    </div>` : ''}
                    ${buildDossierCrossLinks(id)}
                    <div class="mt-10 flex justify-between items-center text-xs text-white/40">
                        <span>命运档案 · 演义与正史对照</span>
                        <div class="flex gap-2">
                            <button type="button" data-dossier-prev class="px-3 py-1 rounded-full border border-white/20 hover:bg-white/5">← 上一位</button>
                            <button type="button" data-dossier-next class="px-3 py-1 rounded-full border border-white/20 hover:bg-white/5">下一位 →</button>
                        </div>
                    </div>
                </div>`;

            const relEl = content.querySelector('#dossier-relations');
            if (relEl) relEl.innerHTML = parseRelationsHtml(merged.relations, merged.faction);
            bindRelationLinks(content);
            bindDossierCrossLinks(content);
            highlightTimelineForCharacter(id);
            requestAnimationFrame(() => renderDossierMiniGraph(id));
            const compareRoot = content.querySelector('#dossier-compare-root');
            if (compareRoot && merged.novelVsHistory?.length) initDossierCompareTabs(compareRoot);

            content.querySelector('[data-dossier-prev]')?.addEventListener('click', () => navigateDossier(-1));
            content.querySelector('[data-dossier-next]')?.addEventListener('click', () => navigateDossier(1));

            modal.className = modal.className.replace(/theme-\w+/g, '').trim();
            modal.classList.add(FACTION_THEME[merged.faction] || 'theme-shu', 'dossier-open');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            const shell = modal.querySelector('.dossier-shell');
            if (shell) shell.scrollTop = 0;
            releaseDossierTrap?.();
            releaseDossierTrap = trapFocus(modal, closeDossier);
        } catch (e) {
            console.error('openDossier', e);
            showToast('打开档案时出错');
        }
    }
    window.openDossier = openDossier;

    function navigateDossier(dir) {
        const ids = Object.keys(window.DEMO_DOSSIERS || {});
        const data = DEMO_DOSSIERS[currentDossierId];
        if (!data) return;
        const same = ids.filter(id => DEMO_DOSSIERS[id].faction === data.faction);
        const idx = same.indexOf(currentDossierId);
        const next = same[(idx + dir + same.length) % same.length];
        openDossier(next);
    }

    function closeDossier() {
        const modal = document.getElementById('dossier-modal');
        modal.classList.remove('flex', 'dossier-open', 'theme-shu', 'theme-wei', 'theme-wu', 'theme-qun');
        modal.classList.add('hidden');
        modal.setAttribute('aria-hidden', 'true');
        releaseDossierTrap?.();
        releaseDossierTrap = null;
        document.body.style.overflow = '';
        currentDossierId = null;
        clearTimelineHighlight();
        if (location.hash.startsWith('#/character/')) history.replaceState(null, '', location.pathname);
    }
    window.closeDossier = closeDossier;

    // ── Timeline ──
    function runTimelineAction(action) {
        if (action.type === 'dossier') openDossier(action.id);
        else if (action.type === 'battle') playFullBattleVideo(action.src, action.title);
        else if (action.type === 'scroll') scrollToSection(action.id);
    }

    function openTimelineEvent(id) {
        const ev = (window.TIMELINE_EVENTS || {})[id];
        if (!ev) return;

        document.querySelectorAll('.timeline-card').forEach(c => c.classList.remove('active', 'timeline-char-active'));
        const activeCard = document.querySelector(`[data-event="${id}"]`);
        activeCard?.classList.add('active');
        if (currentDossierId) activeCard?.classList.add('timeline-char-active');

        const panel = document.getElementById('timeline-panel');
        const yearEl = document.getElementById('timeline-panel-year');
        if (yearEl) {
            yearEl.textContent = ev.year + ' AD';
            yearEl.style.color = ev.color || (window.FACTION_COLORS || {})[ev.faction] || '#C5A26E';
        }
        const titleEl = document.getElementById('timeline-panel-title');
        const bodyEl = document.getElementById('timeline-panel-body');
        if (titleEl) titleEl.textContent = ev.title;
        if (bodyEl) bodyEl.textContent = ev.body;

        const actionsEl = document.getElementById('timeline-panel-actions');
        if (actionsEl && ev.actions) {
            actionsEl.innerHTML = ev.actions.map((a, i) =>
                `<button type="button" data-ta="${i}" class="px-4 py-2 text-xs rounded-full border border-[#C5A26E]/40 hover:bg-[#C5A26E]/10 text-[#C5A26E]">${a.label}</button>`
            ).join('');
            actionsEl.querySelectorAll('[data-ta]').forEach(btn => {
                btn.addEventListener('click', () => runTimelineAction(ev.actions[parseInt(btn.dataset.ta, 10)]));
            });
        }
        panel?.classList.remove('is-hidden');
        setHash('timeline', id);
        if (window.innerWidth < 1024) panel?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    window.openTimelineEvent = openTimelineEvent;

    function renderTimelineEraBand() {
        const band = document.getElementById('timeline-era-band');
        const eras = window.TIMELINE_ERAS || [];
        if (!band || !eras.length) return;
        band.innerHTML = eras.map(e => `
            <div class="timeline-era-segment" style="flex:${e.width};background:${e.color}22;border-bottom:2px solid ${e.color}"
                 title="${e.from}—${e.to} · ${e.label}">
                <span class="timeline-era-label">${e.label}</span>
            </div>`).join('');
    }

    function renderTimeline() {
        const grid = document.getElementById('timeline-grid');
        if (!grid || !window.TIMELINE_EVENTS) return;
        const events = Object.entries(TIMELINE_EVENTS).sort((a, b) => parseInt(a[1].year, 10) - parseInt(b[1].year, 10));
        grid.innerHTML = events.map(([id, ev]) => `
            <div role="button" tabindex="0" data-event="${id}" data-year="${ev.year}" class="timeline-card p-4 rounded-2xl bg-[#111] border-l-4 hover:bg-[#1a1a1a]"
                 style="border-color:${ev.color || '#C5A26E'}" onclick="openTimelineEvent('${id}')">
                <div class="text-xs tracking-widest" style="color:${ev.color || '#C5A26E'}">${ev.year} AD</div>
                <div class="font-semibold text-base mt-1">${ev.title}</div>
                <div class="text-white/60 mt-1 text-xs line-clamp-2 leading-relaxed">${ev.body}</div>
            </div>`).join('');
        renderTimelineEraBand();
    }

    // ── Battle Cinema ──
    function playFullBattleVideo(src, title, opts) {
        if (window.SANGUO_WAR_CINEMA?.open) {
            window.SANGUO_WAR_CINEMA.open(src, title, opts || {});
            return;
        }
        if (!src) {
            showToast('战役影像筹备中，可先查阅时间线与人物档案');
            return;
        }
        const existing = document.getElementById('battle-video-modal');
        if (existing) existing.remove();

        const modal = document.createElement('div');
        modal.id = 'battle-video-modal';
        modal.className = 'battle-video-modal fixed inset-0 z-[100] bg-black/97 flex items-center justify-center p-3 sm:p-6';
        modal.setAttribute('role', 'dialog');
        modal.tabIndex = -1;

        const closeModal = () => {
            const v = modal.querySelector('video');
            if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
            modal.remove();
            document.body.style.overflow = '';
        };

        modal.innerHTML = `
            <div class="w-full max-w-6xl" onclick="event.stopPropagation()">
                <div class="flex justify-between items-start mb-3 gap-4">
                    <div>
                        <div class="text-[#C5A26E]/70 text-xs tracking-widest">战役影院 · 多视角战争</div>
                        <div class="text-white text-xl sm:text-2xl font-semibold heading-serif mt-1">${title}</div>
                    </div>
                    <button type="button" data-close class="text-3xl text-white/40 hover:text-white">×</button>
                </div>
                <div class="relative bg-black rounded-xl overflow-hidden border border-white/10" style="aspect-ratio:16/9">
                    <video controls playsinline preload="metadata" class="w-full h-full" style="max-height:78vh;background:#000">
                        <source src="${src}" type="video/mp4">
                    </video>
                </div>
                <p class="mt-3 text-center text-xs text-white/40">ESC 关闭 · 点击遮罩退出</p>
            </div>`;

        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';
        modal.querySelector('[data-close]').addEventListener('click', closeModal);
        modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
        modal.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
        modal.querySelector('video')?.play().catch(() => {});
    }
    window.playFullBattleVideo = playFullBattleVideo;

    function renderBattleGroups() {
        if (window.__WAR_CINEMA_V2 || window.SANGUO_WAR_CINEMA?.renderBattleGroups) {
            window.SANGUO_WAR_CINEMA?.renderBattleGroups?.();
            return;
        }
        const root = document.getElementById('battle-groups');
        if (!root || !window.BATTLE_GROUPS) return;

        const sorted = [...BATTLE_GROUPS].sort((a, b) => parseInt(a.year, 10) - parseInt(b.year, 10));
        const countLabel = document.getElementById('battle-count-label');
        if (countLabel) countLabel.textContent = String(sorted.length);

        const preferPoster = window.matchMedia('(max-width: 768px)').matches
            || (navigator.connection && (navigator.connection.saveData || navigator.connection.effectiveType === '2g'));
        const posterSrc = (g) => g.previewPoster || getPortraitSrc('zhugeliang');

        root.innerHTML = sorted.map(g => {
            const isArchive = g.status === 'archive' || !g.preview;
            const usePoster = isArchive || (preferPoster && g.previewPoster);
            const media = usePoster
                ? `<img loading="lazy" decoding="async" src="${posterSrc(g)}" alt="${g.name}" class="absolute inset-0 w-full h-full object-cover opacity-55">`
                : `<video preload="none" muted loop playsinline poster="${posterSrc(g)}" class="battle-preview lazy-video absolute inset-0 w-full h-full object-cover opacity-60" data-src="${g.preview}"></video>`;
            const archiveBadge = isArchive
                ? `<span class="battle-archive-badge">${sgIcon('hourglass', 'text-[10px]')} 文献收录 · 影像筹备中</span>`
                : '';
            const perspectiveChips = (g.perspectives || []).map(p => `
                <button type="button" class="perspective-chip" data-src="${p.src}" data-title="${p.title}">
                    ${sgIcon('play', 'text-[10px]')} ${p.label}
                </button>`).join('');
            const charChips = (g.characters || []).slice(0, 3).map(cid => {
                const d = DEMO_DOSSIERS?.[cid];
                return d ? `<button type="button" class="perspective-chip" onclick="openDossier('${cid}')">${sgIcon('user', 'text-[10px]')} ${d.name}</button>` : '';
            }).join('');
            const timelineChip = g.timeline
                ? `<button type="button" class="perspective-chip" onclick="openTimelineEvent('${g.timeline}')">${sgIcon('clock', 'text-[10px]')} 时间线</button>`
                : '';

            return `
            <div class="battle-group" data-battle="${g.id}">
                <div class="battle-group-header">
                    <h4 class="text-2xl heading-serif text-white">${g.name}</h4>
                    <span class="text-sm text-white/50">${g.year} · ${g.place}</span>
                    <span class="text-xs px-2 py-0.5 rounded border" style="border-color:${g.color};color:${g.color}">${g.tag}</span>
                </div>
                <p class="text-sm text-white/70 mb-4 max-w-3xl">${g.summary}</p>
                <div class="battle-card group rounded-3xl overflow-hidden border bg-[#0F0E0B] mb-3 ${isArchive ? 'battle-card-archive' : ''}" style="border-color:${g.color}44">
                    <div class="h-48 md:h-56 relative overflow-hidden flex items-end p-6">
                        ${media}
                        ${archiveBadge}
                        <div class="relative z-10 text-white text-xl heading-serif">${g.name}</div>
                    </div>
                    <div class="p-4 flex flex-wrap gap-2">
                        ${perspectiveChips}
                        ${charChips}
                        ${timelineChip}
                    </div>
                </div>
            </div>`;
        }).join('');

        root.querySelectorAll('.perspective-chip[data-src]').forEach(btn => {
            btn.addEventListener('click', () => playFullBattleVideo(btn.dataset.src, btn.dataset.title));
        });
        window.SANGUO_ASSETS?.observeLazyVideos?.(root);
        initVideoPreviews(root);
    }

    function initVideoPreviews(scope = document) {
        scope.querySelectorAll('.battle-preview').forEach(video => {
            const card = video.closest('.battle-card') || video.closest('.battle-group');
            if (!card) return;
            card.onmouseenter = () => {
                window.SANGUO_ASSETS?.loadVideoSource?.(video);
                video.play().catch(() => {});
            };
            card.onmouseleave = () => { video.pause(); video.currentTime = 0; };
        });
    }

    // ── Character Grid (all dossiers) ──
    function renderCharacterGrid() {
        const grid = document.getElementById('character-grid');
        if (!grid || !window.DEMO_DOSSIERS) return;

        const order = window.CHARACTER_ORDER || [];
        const ids = [...order.filter(id => DEMO_DOSSIERS[id]), ...Object.keys(DEMO_DOSSIERS).filter(id => !order.includes(id))];
        const fstyle = window.FACTION_CARD_STYLE || {};

        grid.innerHTML = ids.map(id => {
            const d = DEMO_DOSSIERS[id];
            const meta = (window.CHARACTER_ARCS || {})[id] || {};
            const fs = fstyle[d.faction] || { border: '#C5A26E', grad: 'from-[#C5A26E]/20' };
            const rank = (d.title || '').split('·')[0].trim().slice(0, 8);
            const subtitle = [d.style, meta.keywords].filter(Boolean).join(' · ');
            return `
            <div class="character-card group rounded-2xl overflow-hidden cursor-pointer border" data-char-id="${id}" data-faction="${d.faction}" style="border-color:${fs.border}55" onclick="openDossier('${id}')">
                <div class="relative h-72 overflow-hidden bg-black">
                    ${portraitMarkup(d.name, id, { imgExtra: 'group-hover:scale-105 transition-transform duration-700' })}
                    <div class="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/80 text-[10px] border" style="border-color:${fs.border};color:${fs.border}">${d.faction}</div>
                    <div class="absolute bottom-0 inset-x-0 h-1/3 bg-gradient-to-t from-black/90 to-transparent"></div>
                </div>
                <div class="p-4">
                    <div class="flex justify-between items-baseline gap-2">
                        <div class="min-w-0">
                            <div class="font-semibold text-lg truncate">${d.name}</div>
                            <div class="text-[#C5A26E] text-xs truncate">${subtitle || d.style}</div>
                        </div>
                        <div class="text-right shrink-0">
                            <div class="text-[10px] text-white/40">${d.years}</div>
                            <div class="text-[10px] text-[#C5A26E]/80">${rank}</div>
                        </div>
                    </div>
                    <div class="mt-3 text-xs text-white/65 line-clamp-2 leading-relaxed">${d.bio}</div>
                </div>
            </div>`;
        }).join('');

        const label = document.getElementById('char-count-label');
        if (label) label.textContent = String(ids.length);
    }

    // ── Relation Graph (force-directed + zoom/pan + schema-driven) ──
    function initRelationGraph() {
        const canvas = document.getElementById('relation-graph');
        const baseGraph = window.RELATION_GRAPH;
        if (!canvas || !baseGraph) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const fcolors = { '蜀': '#8C5A3A', '魏': '#5A6270', '吴': '#2A5F4E', '群雄': '#6B4E3D' };

        let w = 800, h = 420;
        let scale = 1, panX = 0, panY = 0;
        let hovered = null;
        let hoveredEdge = null;
        let dragging = false, panning = false, moved = false;
        let lastX = 0, lastY = 0;
        let simNodes = [];
        let activeEdges = [];
        let rafId = null;
        let activeFactionFilter = 'all';

        function getFilteredGraph() {
            const schema = window.SANGUO_SCHEMA;
            let nodes = baseGraph.nodes;
            let edges = baseGraph.edges;
            if (graphFocusBattleId && schema?.getBattleGraphFocus) {
                const f = schema.getBattleGraphFocus(graphFocusBattleId);
                if (f) { nodes = f.nodes; edges = f.edges; }
            } else if (graphFocusMode === 'character' && graphFocusCharacterId && schema?.getCharacterGraphFocus) {
                const f = schema.getCharacterGraphFocus(graphFocusCharacterId, 1);
                if (f) { nodes = f.nodes; edges = f.edges; }
            }
            return { nodes, edges };
        }

        function isNodeVisible(n) {
            const { nodes } = getFilteredGraph();
            if (!nodes.some(x => x.id === n.id)) return false;
            return activeFactionFilter === 'all' || n.faction === activeFactionFilter;
        }

        function visibleNodes() {
            return simNodes.filter(isNodeVisible);
        }

        function initSim() {
            const { nodes, edges } = getFilteredGraph();
            activeEdges = edges;
            const prev = new Map(simNodes.map(n => [n.id, n]));
            simNodes = nodes.map(n => {
                const old = prev.get(n.id);
                return {
                    ...n,
                    x: old ? old.x : n.x * w,
                    y: old ? old.y : n.y * h,
                    vx: old ? old.vx * 0.5 : 0,
                    vy: old ? old.vy * 0.5 : 0
                };
            });
        }

        function applyFilters() {
            hovered = null;
            hoveredEdge = null;
            dragging = null;
            initSim();
            draw();
        }

        function resize() {
            const rect = canvas.getBoundingClientRect();
            w = rect.width;
            h = rect.height;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            if (!simNodes.length) initSim();
            draw();
        }

        function simStep() {
            const centerX = w / 2, centerY = h / 2;
            const visible = visibleNodes();
            for (let i = 0; i < visible.length; i++) {
                for (let j = i + 1; j < visible.length; j++) {
                    const a = visible[i], b = visible[j];
                    let dx = a.x - b.x, dy = a.y - b.y;
                    let dist = Math.hypot(dx, dy) || 1;
                    const force = 4200 / (dist * dist);
                    dx = (dx / dist) * force;
                    dy = (dy / dist) * force;
                    a.vx += dx; a.vy += dy;
                    b.vx -= dx; b.vy -= dy;
                }
            }
            activeEdges.forEach(e => {
                const a = simNodes.find(n => n.id === e.from);
                const b = simNodes.find(n => n.id === e.to);
                if (!a || !b || !isNodeVisible(a) || !isNodeVisible(b)) return;
                const dx = b.x - a.x, dy = b.y - a.y;
                const dist = Math.hypot(dx, dy) || 1;
                const force = (dist - 120) * 0.008;
                a.vx += (dx / dist) * force;
                a.vy += (dy / dist) * force;
                b.vx -= (dx / dist) * force;
                b.vy -= (dy / dist) * force;
            });
            visible.forEach(n => {
                n.vx += (centerX - n.x) * 0.0008;
                n.vy += (centerY - n.y) * 0.0008;
                n.vx *= 0.88;
                n.vy *= 0.88;
                if (n !== dragging) {
                    n.x += n.vx;
                    n.y += n.vy;
                    n.x = Math.max(40, Math.min(w - 40, n.x));
                    n.y = Math.max(40, Math.min(h - 40, n.y));
                }
            });
        }

        function toScreen(n) {
            return { x: (n.x + panX) * scale + w / 2 * (1 - scale), y: (n.y + panY) * scale + h / 2 * (1 - scale) };
        }

        function fromScreen(sx, sy) {
            return { x: (sx - w / 2 * (1 - scale)) / scale - panX, y: (sy - h / 2 * (1 - scale)) / scale - panY };
        }

        function draw() {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = '#0A0A0A';
            ctx.fillRect(0, 0, w, h);

            activeEdges.forEach(e => {
                const a = simNodes.find(n => n.id === e.from);
                const b = simNodes.find(n => n.id === e.to);
                if (!a || !b || !isNodeVisible(a) || !isNodeVisible(b)) return;
                const pa = toScreen(a), pb = toScreen(b);
                const isHot = hoveredEdge === e;
                ctx.beginPath();
                ctx.moveTo(pa.x, pa.y);
                ctx.lineTo(pb.x, pb.y);
                ctx.strokeStyle = isHot ? 'rgba(212,184,138,0.85)' : 'rgba(197,162,110,0.28)';
                ctx.lineWidth = isHot ? 2.2 : 1.2;
                ctx.stroke();
                if (isHot && e.label) {
                    const mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2;
                    ctx.font = '10px "Noto Sans SC", sans-serif';
                    ctx.fillStyle = '#D4B88A';
                    ctx.textAlign = 'center';
                    ctx.fillText(e.label, mx, my - 6);
                }
            });

            visibleNodes().forEach(n => {
                const p = toScreen(n);
                const r = hovered === n.id ? 20 : 16;
                ctx.beginPath();
                ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
                ctx.fillStyle = fcolors[n.faction] || '#444';
                ctx.fill();
                ctx.strokeStyle = hovered === n.id ? '#D4B88A' : '#C5A26E';
                ctx.lineWidth = hovered === n.id ? 2.5 : 1.5;
                ctx.stroke();
                ctx.fillStyle = '#E5E0D5';
                ctx.font = '11px "Noto Sans SC", sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(n.name, p.x, p.y + 3);
            });
        }

        function loop() {
            if (!dragging) simStep();
            draw();
            rafId = requestAnimationFrame(loop);
        }

        function distToSegment(px, py, x1, y1, x2, y2) {
            const dx = x2 - x1, dy = y2 - y1;
            const len = dx * dx + dy * dy || 1;
            let t = ((px - x1) * dx + (py - y1) * dy) / len;
            t = Math.max(0, Math.min(1, t));
            return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
        }

        function hitTest(sx, sy) {
            const p = fromScreen(sx, sy);
            for (const n of visibleNodes()) {
                if (Math.hypot(p.x - n.x, p.y - n.y) < 22) return n;
            }
            return null;
        }

        function hitTestEdge(sx, sy) {
            const p = fromScreen(sx, sy);
            let best = null, bestD = 8;
            activeEdges.forEach(e => {
                const a = simNodes.find(n => n.id === e.from);
                const b = simNodes.find(n => n.id === e.to);
                if (!a || !b || !isNodeVisible(a) || !isNodeVisible(b)) return;
                const d = distToSegment(p.x, p.y, a.x, a.y, b.x, b.y);
                if (d < bestD) { bestD = d; best = e; }
            });
            return best;
        }

        function setGraphFactionFilter(faction) {
            activeFactionFilter = faction;
            hovered = null;
            hoveredEdge = null;
            dragging = null;
            document.querySelectorAll('.graph-filter-btn').forEach(btn => {
                const active = btn.dataset.graphFaction === faction;
                btn.classList.toggle('active', active);
                btn.classList.toggle('border-[#C5A26E]', active);
                btn.classList.toggle('bg-[#C5A26E]', active);
                btn.classList.toggle('text-black', active);
                btn.classList.toggle('font-medium', active);
            });
        }

        function setGraphFocusMode(mode) {
            graphFocusMode = mode;
            if (mode === 'all') {
                graphFocusCharacterId = null;
                graphFocusBattleId = '';
                const sel = document.getElementById('graph-battle-filter');
                if (sel) sel.value = '';
            }
            document.querySelectorAll('.graph-focus-btn').forEach(btn => {
                const on = btn.dataset.graphFocus === mode;
                btn.classList.toggle('active', on);
                btn.classList.toggle('border-[#C5A26E]', on);
                btn.classList.toggle('text-[#C5A26E]', on);
            });
            applyFilters();
        }

        document.querySelectorAll('.graph-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => setGraphFactionFilter(btn.dataset.graphFaction));
        });

        document.querySelectorAll('.graph-focus-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.dataset.graphFocus === 'character') {
                    if (!graphFocusCharacterId && currentDossierId) graphFocusCharacterId = currentDossierId;
                    if (!graphFocusCharacterId) {
                        showToast('请先打开一位人物档案，或从档案内点击「在关系图中聚焦」');
                        return;
                    }
                    graphFocusBattleId = '';
                    const sel = document.getElementById('graph-battle-filter');
                    if (sel) sel.value = '';
                }
                setGraphFocusMode(btn.dataset.graphFocus);
            });
        });

        const battleSelect = document.getElementById('graph-battle-filter');
        if (battleSelect) {
            (window.BATTLE_GROUPS || []).forEach(b => {
                const opt = document.createElement('option');
                opt.value = b.id;
                opt.textContent = b.name;
                battleSelect.appendChild(opt);
            });
            battleSelect.addEventListener('change', () => {
                graphFocusBattleId = battleSelect.value;
                if (graphFocusBattleId) {
                    graphFocusMode = 'all';
                    graphFocusCharacterId = null;
                    document.querySelectorAll('.graph-focus-btn').forEach(btn => {
                        const on = btn.dataset.graphFocus === 'all';
                        btn.classList.toggle('active', on);
                        btn.classList.toggle('border-[#C5A26E]', on);
                        btn.classList.toggle('text-[#C5A26E]', on);
                    });
                }
                applyFilters();
            });
        }

        graphApi = { applyFilters, setGraphFocusMode };

        if (!relationTooltip) {
            relationTooltip = document.createElement('div');
            relationTooltip.className = 'relation-tooltip';
            document.body.appendChild(relationTooltip);
        }

        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            scale = Math.max(0.5, Math.min(2.5, scale * (e.deltaY < 0 ? 1.08 : 0.92)));
        }, { passive: false });

        canvas.addEventListener('mousedown', (e) => {
            moved = false;
            const rect = canvas.getBoundingClientRect();
            const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
            const n = hitTest(sx, sy);
            if (n) { dragging = n; canvas.style.cursor = 'grabbing'; }
            else { panning = true; lastX = e.clientX; lastY = e.clientY; canvas.style.cursor = 'grabbing'; }
        });

        window.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
            if (dragging) {
                moved = true;
                const p = fromScreen(sx, sy);
                dragging.x = p.x; dragging.y = p.y;
                dragging.vx = dragging.vy = 0;
                return;
            }
            if (panning) {
                if (Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY) > 2) moved = true;
                panX += (e.clientX - lastX) / scale;
                panY += (e.clientY - lastY) / scale;
                lastX = e.clientX; lastY = e.clientY;
                return;
            }
            const n = hitTest(sx, sy);
            hovered = n?.id || null;
            hoveredEdge = n ? null : hitTestEdge(sx, sy);
            canvas.style.cursor = n ? 'pointer' : (hoveredEdge ? 'help' : 'grab');
            if (n) {
                relationTooltip.style.display = 'block';
                relationTooltip.style.left = e.clientX + 12 + 'px';
                relationTooltip.style.top = e.clientY + 12 + 'px';
                relationTooltip.textContent = `${n.name} · ${n.faction}`;
            } else if (hoveredEdge) {
                const a = baseGraph.nodes.find(x => x.id === hoveredEdge.from);
                const b = baseGraph.nodes.find(x => x.id === hoveredEdge.to);
                relationTooltip.style.display = 'block';
                relationTooltip.style.left = e.clientX + 12 + 'px';
                relationTooltip.style.top = e.clientY + 12 + 'px';
                relationTooltip.textContent = `${a?.name || ''} — ${hoveredEdge.label} — ${b?.name || ''}`;
            } else relationTooltip.style.display = 'none';
        });

        window.addEventListener('mouseup', () => {
            dragging = null;
            panning = false;
            canvas.style.cursor = 'grab';
        });

        canvas.addEventListener('click', (e) => {
            if (moved) return;
            const rect = canvas.getBoundingClientRect();
            const n = hitTest(e.clientX - rect.left, e.clientY - rect.top);
            if (n) openDossier(n.id);
        });

        canvas.addEventListener('mouseleave', () => {
            hovered = null;
            hoveredEdge = null;
            relationTooltip.style.display = 'none';
        });

        window.addEventListener('resize', resize);
        canvas.style.cursor = 'grab';
        resize();
        if (rafId) cancelAnimationFrame(rafId);
        loop();
    }

    const HERO_VIDEOS = {
        hulao: 'assets/battles/hulao-pass-wide-duel.mp4',
        chibi: 'assets/battles/red-cliffs-zhouyu-perspective.mp4'
    };

    function initHeroVideo() {
        if (window.__HERO_CINEMA_V2 || window.__HERO_CINEMA_ACTIVE) return;
        const video = document.getElementById('hero-video');
        const source = document.getElementById('hero-video-source');
        if (!video) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const mobile = window.matchMedia('(max-width: 767px)').matches;
        if (mobile) {
            video.removeAttribute('src');
            source?.removeAttribute('src');
            return;
        }
        if (reduced) return;

        const saved = localStorage.getItem('sanguo-hero-video');
        const initial = (saved && HERO_VIDEOS[saved]) ? saved : 'hulao';

        function setHeroVideo(key) {
            const src = HERO_VIDEOS[key];
            if (!src) return;
            if (source) {
                source.dataset.src = src;
                source.removeAttribute('src');
            } else {
                video.dataset.src = src;
            }
            video.dataset.loaded = '';
            window.SANGUO_ASSETS?.loadVideoSource?.(video);
            if (video.getBoundingClientRect().top < window.innerHeight) {
                video.play().catch(() => {});
            }
            localStorage.setItem('sanguo-hero-video', key);
            document.querySelectorAll('.hero-video-btn').forEach(btn => {
                const active = btn.dataset.heroVideo === key;
                btn.classList.toggle('active', active);
                btn.classList.toggle('border-[#C5A26E]', active);
                btn.classList.toggle('bg-[#C5A26E]', active);
                btn.classList.toggle('text-black', active);
                btn.classList.toggle('font-medium', active);
                btn.classList.toggle('border-white/30', !active);
                btn.classList.toggle('text-white/70', !active);
            });
        }

        document.querySelectorAll('.hero-video-btn').forEach(btn => {
            btn.addEventListener('click', () => setHeroVideo(btn.dataset.heroVideo));
        });

        if (initial !== 'hulao') setHeroVideo(initial);
        window.SANGUO_ASSETS?.initHeroLazyVideo?.();
    }

    // ── Archive lazy load ──
    function initArchiveLazyLoad() {
        const map = {
            'archive-heart-lazy': 'data/archive-heart.html',
            'story-outline-lazy': 'data/archive-outline.html',
            'wikipedia-lazy': 'data/archive-wikipedia.html'
        };
        Object.entries(map).forEach(([id, url]) => {
            const container = document.getElementById(id);
            const details = container?.closest('details');
            if (!container || !details) return;
            details.addEventListener('toggle', async () => {
                if (!details.open || container.dataset.loaded === '1') return;
                container.dataset.loaded = '1';
                container.innerHTML = '<div class="archive-lazy-hint">载入文献中…</div>';
                try {
                    const res = await fetch(url);
                    if (!res.ok) throw new Error('fetch failed');
                    container.innerHTML = await res.text();
                } catch {
                    container.innerHTML = '<p class="text-sm text-white/50 py-6">无法加载文献。请通过本地服务器打开本站，或确认 data/ 目录与页面同级。</p>';
                    container.dataset.loaded = '';
                }
            });
        });
    }

    // ── ⌘K 全局搜索 ──
    function buildSearchIndex() {
        const items = [];
        Object.entries(window.DEMO_DOSSIERS || {}).forEach(([id, d]) => {
            items.push({
                type: '人物', label: d.name, sub: d.title || d.style,
                hay: [d.name, d.style, d.title, d.bio, d.quote, ...(d.quotes || [])].join(' '),
                run: () => { openDossier(id); scrollToSection('characters'); }
            });
        });
        (window.BATTLE_GROUPS || []).forEach(g => {
            items.push({
                type: '战役', label: g.name, sub: `${g.year} · ${g.place}`,
                hay: [g.name, g.summary, g.tag, g.place].join(' '),
                run: () => { scrollToSection('cinema'); setHash('battle', g.id); }
            });
        });
        Object.entries(window.TIMELINE_EVENTS || {}).forEach(([id, ev]) => {
            items.push({
                type: '时间线', label: ev.title, sub: `${ev.year} AD`,
                hay: [ev.title, ev.body, ev.year].join(' '),
                run: () => { scrollToSection('atlas'); setTimeout(() => openTimelineEvent(id), 200); }
            });
        });
        (window.CURATED_JOURNEYS || []).forEach(j => {
            items.push({
                type: '漫游', label: j.title, sub: j.subtitle || '',
                hay: [j.title, j.subtitle, j.description].join(' '),
                run: () => { scrollToSection('journeys'); startJourney(j.id); }
            });
        });
        return items;
    }

    function initCommandPalette() {
        const palette = document.getElementById('command-palette');
        const input = document.getElementById('command-input');
        const results = document.getElementById('command-results');
        if (!palette || !input || !results) return;

        const index = buildSearchIndex();
        let activeIdx = 0;
        let visible = [];

        const render = (q) => {
            const query = q.trim().toLowerCase();
            visible = !query ? index.slice(0, 12) : index.filter(it => it.hay.toLowerCase().includes(query)).slice(0, 16);
            activeIdx = 0;
            if (!visible.length) {
                results.innerHTML = '<div class="px-4 py-6 text-sm text-white/40 text-center">无匹配结果</div>';
                return;
            }
            results.innerHTML = visible.map((it, i) => `
                <button type="button" class="command-result${i === 0 ? ' is-active' : ''}" data-idx="${i}">
                    <span class="command-result-type">${it.type}</span>
                    <span class="flex-1 min-w-0">
                        <span class="block truncate">${it.label}</span>
                        <span class="block text-[10px] text-white/40 truncate">${it.sub || ''}</span>
                    </span>
                </button>`).join('');
            results.querySelectorAll('.command-result').forEach(btn => {
                btn.addEventListener('click', () => {
                    visible[+btn.dataset.idx]?.run();
                    closePalette();
                });
            });
        };

        const openPalette = () => {
            palette.classList.add('is-open');
            palette.setAttribute('aria-hidden', 'false');
            input.value = '';
            render('');
            setTimeout(() => input.focus(), 30);
        };
        const closePalette = () => {
            palette.classList.remove('is-open');
            palette.setAttribute('aria-hidden', 'true');
        };

        document.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                palette.classList.contains('is-open') ? closePalette() : openPalette();
            }
        });
        palette.addEventListener('click', (e) => { if (e.target === palette) closePalette(); });
        input.addEventListener('input', () => render(input.value));
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { closePalette(); return; }
            if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = Math.min(activeIdx + 1, visible.length - 1); highlightResult(); }
            if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = Math.max(activeIdx - 1, 0); highlightResult(); }
            if (e.key === 'Enter' && visible[activeIdx]) { visible[activeIdx].run(); closePalette(); }
        });
        function highlightResult() {
            results.querySelectorAll('.command-result').forEach((el, i) => {
                el.classList.toggle('is-active', i === activeIdx);
            });
        }
        document.getElementById('command-open-btn')?.addEventListener('click', openPalette);
        document.getElementById('mobile-search-btn')?.addEventListener('click', openPalette);
        window.SANGUO_SEARCH = { open: openPalette, close: closePalette };
    }

    // ── 史诗时间卷轴 ──
    function initEpicReel() {
        const section = document.getElementById('epic-reel');
        const fill = document.getElementById('epic-reel-fill');
        const cards = section?.querySelectorAll('.epic-reel-era-card');
        if (!section || !fill || !cards?.length) return;

        const onScroll = () => {
            const rect = section.getBoundingClientRect();
            const vh = window.innerHeight;
            const progress = Math.min(1, Math.max(0, (vh - rect.top) / (rect.height + vh * 0.35)));
            fill.style.width = `${progress * 100}%`;
            const markers = section.querySelectorAll('.epic-reel-markers span');
            cards.forEach((card, i) => {
                const threshold = (i + 1) / cards.length;
                const lit = progress >= threshold * 0.55;
                card.classList.toggle('is-lit', lit);
                if (markers[i]) markers[i].classList.toggle('is-lit', lit);
            });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // ── Archive search + quick nav ──
    function initArchiveSearch() {
        const input = document.getElementById('archive-search');
        if (!input) return;

        document.querySelectorAll('.archive-nav-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const target = document.getElementById(chip.dataset.archiveTarget);
                if (!target) return;
                if (target.tagName === 'DETAILS') target.open = true;
                requestAnimationFrame(() => {
                    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                });
                input.value = '';
                document.querySelectorAll('.archive-fold').forEach(f => {
                    f.classList.remove('is-search-hidden', 'is-search-hit');
                });
            });
        });

        input.addEventListener('input', () => {
            const q = input.value.trim().toLowerCase();
            let hits = 0;
            document.querySelectorAll('.archive-fold').forEach(fold => {
                fold.classList.remove('is-search-hit', 'is-search-hidden');
                if (!q) return;
                const text = fold.textContent.toLowerCase();
                const match = text.includes(q);
                fold.classList.toggle('is-search-hidden', !match);
                if (match) {
                    hits += 1;
                    fold.classList.add('is-search-hit');
                    fold.open = true;
                }
            });
            if (q && hits === 0) showToast?.('未找到匹配文献');
        });
    }

    // ── Scroll reveal ──
    function initScrollReveal() {
        const sections = document.querySelectorAll('section');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!('IntersectionObserver' in window) || reduced) {
            sections.forEach(s => s.classList.add('is-visible'));
            return;
        }
        sections.forEach(s => s.classList.add('reveal-on-scroll', 'reveal-pending'));
        const obs = new IntersectionObserver((entries, o) => {
            entries.forEach(e => {
                if (e.isIntersecting) { revealSection(e.target); o.unobserve(e.target); }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
        sections.forEach(s => obs.observe(s));
        const hashTarget = document.getElementById((location.hash || '').replace(/^#/, ''));
        if (hashTarget?.tagName === 'SECTION') revealSection(hashTarget);
    }

    // ── Global keys ──
    function initGlobalKeys() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.getElementById('battle-video-modal')?.remove();
                document.getElementById('museum-map-panel')?.classList.remove('is-open');
                document.getElementById('guide-overlay')?.classList.remove('is-open');
                if (!document.getElementById('journey-player')?.classList.contains('hidden')) closeJourneyPlayer();
                else if (!document.getElementById('dossier-modal')?.classList.contains('hidden')) closeDossier();
                document.body.style.overflow = '';
            }
            if (activeJourneyId && !document.getElementById('journey-player')?.classList.contains('hidden')) {
                if (e.key === 'ArrowRight') {
                    const j = getJourney();
                    if (j && activeJourneyStep < j.steps.length - 1) { activeJourneyStep++; updateJourneyUI(); }
                }
                if (e.key === 'ArrowLeft' && activeJourneyStep > 0) { activeJourneyStep--; updateJourneyUI(); }
                if (e.key === 'Enter') playJourneyStep();
            }
            if (!document.getElementById('dossier-modal')?.classList.contains('hidden')) {
                if (e.key === 'ArrowLeft') navigateDossier(-1);
                if (e.key === 'ArrowRight') navigateDossier(1);
            }
        });
    }

    // ── PWA ──
    function registerSW() {
        if ('serviceWorker' in navigator && location.protocol !== 'file:') {
            navigator.serviceWorker.register('sw.js?v=22').catch(() => {});
        }
    }

    function heroPath(type) {
        if (type === 'journey') {
            const first = (window.CURATED_JOURNEYS || [])[0];
            scrollToSection('journeys');
            if (first) startJourney(first.id);
            return;
        }
        if (type === 'liubei') { openDossier('liubei'); scrollToSection('characters'); }
        else if (type === 'chibi') { scrollToSection('cinema'); setHash('battle', 'chibi'); }
        else if (type === 'timeline') { scrollToSection('atlas'); setTimeout(() => openTimelineEvent('huangjin'), 400); }
    }
    window.heroPath = heroPath;

    function startDefaultJourney() {
        const first = (window.CURATED_JOURNEYS || [])[0];
        scrollToSection('journeys');
        if (first) startJourney(first.id);
    }
    window.startDefaultJourney = startDefaultJourney;

    function openRandomCharacter() {
        const ids = Object.keys(window.DEMO_DOSSIERS || {});
        if (!ids.length) return;
        const id = ids[Math.floor(Math.random() * ids.length)];
        openDossier(id);
        scrollToSection('characters');
        showToast(`随机命运：${window.DEMO_DOSSIERS[id]?.name || id}`);
    }
    window.openRandomCharacter = openRandomCharacter;

    function pickFateCardId() {
        const ids = Object.keys(window.DEMO_DOSSIERS || {});
        if (!ids.length) return null;
        if (currentDossierId && DEMO_DOSSIERS[currentDossierId]) return currentDossierId;
        return ids[Math.floor(Math.random() * ids.length)];
    }

    function drawFateCard(id) {
        const canvas = document.getElementById('fate-card-canvas');
        const d = id && window.DEMO_DOSSIERS?.[id];
        if (!canvas || !d) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        const factionColor = { '蜀': '#B8874A', '魏': '#9AA0AA', '吴': '#4C9A7D', '群雄': '#9A6A4C' }[d.faction] || '#C5A26E';

        ctx.fillStyle = '#080808';
        ctx.fillRect(0, 0, w, h);
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, factionColor + '44');
        grad.addColorStop(0.42, '#111111');
        grad.addColorStop(1, '#000000');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = factionColor;
        ctx.lineWidth = 10;
        ctx.strokeRect(44, 44, w - 88, h - 88);
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 2;
        ctx.strokeRect(76, 76, w - 152, h - 152);

        ctx.fillStyle = 'rgba(197,162,110,0.12)';
        ctx.beginPath();
        ctx.arc(w * 0.82, h * 0.18, 210, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = factionColor;
        ctx.font = '700 34px "Noto Sans SC", "Microsoft YaHei", sans-serif';
        ctx.fillText('ROMANCE OF THE THREE KINGDOMS', 96, 150);
        ctx.fillStyle = '#F3E9D2';
        ctx.font = '700 138px "Noto Serif SC", "Microsoft YaHei", serif';
        ctx.fillText(d.name, 96, 325);
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.font = '42px "Noto Sans SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(`${d.style || ''} · ${d.faction || ''} · ${d.years || ''}`, 102, 390);

        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.fillRect(96, 500, w - 192, 280);
        ctx.fillStyle = '#E5E0D5';
        ctx.font = '44px "Noto Serif SC", "Microsoft YaHei", serif';
        wrapCanvasText(ctx, `「${d.quote || d.title || '命运未定，仍可一战。'}」`, 130, 580, w - 260, 66, 3);

        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.font = '34px "Noto Sans SC", "Microsoft YaHei", sans-serif';
        wrapCanvasText(ctx, d.bio || d.fullBio || '', 104, 880, w - 208, 52, 5);

        ctx.fillStyle = factionColor;
        ctx.font = '700 30px "Noto Sans SC", "Microsoft YaHei", sans-serif';
        ctx.fillText('三国演义：命运档案馆', 96, h - 130);
        ctx.fillStyle = 'rgba(255,255,255,0.46)';
        ctx.font = '26px "Noto Sans SC", "Microsoft YaHei", sans-serif';
        ctx.fillText('演义与正史对照 · 数字策展 · 2026', 96, h - 92);
    }

    function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
        const chars = String(text || '').replace(/\s+/g, ' ').split('');
        let line = '';
        let lines = 0;
        for (const ch of chars) {
            const test = line + ch;
            if (ctx.measureText(test).width > maxWidth && line) {
                ctx.fillText(line, x, y);
                y += lineHeight;
                lines += 1;
                line = ch;
                if (lines >= maxLines - 1) break;
            } else {
                line = test;
            }
        }
        if (line && lines < maxLines) ctx.fillText(line + (chars.join('').length > line.length && lines >= maxLines - 1 ? '…' : ''), x, y);
    }

    function openFateCard(id) {
        currentFateCardId = id || pickFateCardId();
        if (!currentFateCardId) return;
        const modal = document.getElementById('fate-card-modal');
        modal?.classList.remove('hidden');
        modal?.setAttribute('aria-hidden', 'false');
        drawFateCard(currentFateCardId);
    }
    window.openFateCard = openFateCard;

    function closeFateCard() {
        const modal = document.getElementById('fate-card-modal');
        modal?.classList.add('hidden');
        modal?.setAttribute('aria-hidden', 'true');
    }
    window.closeFateCard = closeFateCard;

    function downloadFateCard() {
        const canvas = document.getElementById('fate-card-canvas');
        const d = currentFateCardId && window.DEMO_DOSSIERS?.[currentFateCardId];
        if (!canvas || !d) return;
        const a = document.createElement('a');
        a.download = `sanguo-fate-${currentFateCardId}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
    }
    window.downloadFateCard = downloadFateCard;

    function init() {
        initNav();
        initMobileNav();
        initMuseumMap();
        initGuide();
        renderJourneyCards();
        initJourneyPlayer();
        renderCharacterGrid();
        window.SANGUO_ASSETS?.observeLazyImages?.();
        renderTimeline();
        renderBattleGroups();
        initRelationGraph();
        initHeroVideo();
        initArchiveSearch();
        initArchiveLazyLoad();
        initCommandPalette();
        initEpicReel();
        initGlobalKeys();
        initScrollReveal();
        registerSW();
        updateSiteStats();

        const firstFilter = document.querySelector('.filter-btn');
        firstFilter?.classList.add('active', 'border-[#C5A26E]', 'bg-[#C5A26E]', 'text-black');

        handleHashRoute();
        const g = window.RELATION_GRAPH;
        console.log('%c[三国演义：命运档案馆] 图谱驱动版已加载', 'color:#C5A26E',
            g ? `${g.nodes.length} 节点 · ${g.edges.length} 关系边` : '');
    }

    window.addEventListener('load', init);
})();

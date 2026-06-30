// 三国演义：命运档案馆 — 统一内容图谱层（Schema / Index / Graph Builder）
(function () {
    'use strict';

    const FACTION_ANCHOR = {
        '蜀': { cx: 0.22, cy: 0.38 },
        '魏': { cx: 0.76, cy: 0.30 },
        '吴': { cx: 0.62, cy: 0.70 },
        '群雄': { cx: 0.16, cy: 0.72 }
    };

    /** @typedef {{ name: string, label: string, targetId?: string }} RelationPart */
    /** @typedef {{ id: string, timeline: string[], battles: string[], relations: RelationPart[] }} CharacterIndexEntry */

    function parseRelationParts(relations) {
        if (!relations || typeof relations !== 'string') return [];
        const nameToId = window.NAME_TO_ID || {};
        return relations.split('、').map(part => {
            const m = part.match(/^([^（(]+)[（(]([^）)]+)[）)]/);
            const name = (m ? m[1] : part).trim();
            const label = m ? m[2].trim() : '';
            const targetId = nameToId[name] || null;
            return { name, label, targetId };
        }).filter(r => r.name);
    }

    function parseLifeYears(years) {
        if (!years) return { birth: null, death: null };
        const m = String(years).match(/(\d+|[？?])—(\d+|[？?])/);
        if (!m) return { birth: null, death: null };
        const parse = v => (v === '？' || v === '?' ? null : parseInt(v, 10));
        return { birth: parse(m[1]), death: parse(m[2]) };
    }

    function factionLayout(id, faction, indexInFaction, countInFaction) {
        const anchor = FACTION_ANCHOR[faction] || FACTION_ANCHOR['群雄'];
        const angle = (indexInFaction / Math.max(countInFaction, 1)) * Math.PI * 2 - Math.PI / 2;
        const radius = 0.08 + (countInFaction > 8 ? 0.12 : 0.10);
        return {
            x: anchor.cx + Math.cos(angle) * radius,
            y: anchor.cy + Math.sin(angle) * radius * 0.85
        };
    }

    function buildRelationGraph() {
        const dossiers = window.DEMO_DOSSIERS || {};
        const order = window.CHARACTER_ORDER || Object.keys(dossiers);
        const ids = [...order.filter(id => dossiers[id]), ...Object.keys(dossiers).filter(id => !order.includes(id))];

        const factionBuckets = {};
        ids.forEach(id => {
            const f = dossiers[id].faction || '群雄';
            if (!factionBuckets[f]) factionBuckets[f] = [];
            factionBuckets[f].push(id);
        });

        const nodes = ids.map(id => {
            const d = dossiers[id];
            const f = d.faction || '群雄';
            const bucket = factionBuckets[f] || [];
            const idx = bucket.indexOf(id);
            const pos = factionLayout(id, f, idx, bucket.length);
            return { id, name: d.name, faction: f, x: pos.x, y: pos.y };
        });

        const edgeMap = new Map();
        const addEdge = (from, to, label) => {
            if (!from || !to || from === to || !dossiers[from] || !dossiers[to]) return;
            const key = [from, to].sort().join('|') + '|' + (label || '');
            if (!edgeMap.has(key)) edgeMap.set(key, { from, to, label: label || '关联' });
        };

        ids.forEach(id => {
            parseRelationParts(dossiers[id].relations).forEach(rel => {
                if (rel.targetId) addEdge(id, rel.targetId, rel.label);
            });
        });

        return { nodes, edges: Array.from(edgeMap.values()) };
    }

    function buildCharacterIndex() {
        const dossiers = window.DEMO_DOSSIERS || {};
        const index = {};

        Object.keys(dossiers).forEach(id => {
            index[id] = {
                id,
                timeline: [],
                battles: [],
                relations: parseRelationParts(dossiers[id].relations),
                life: parseLifeYears(dossiers[id].years)
            };
        });

        Object.entries(window.TIMELINE_EVENTS || {}).forEach(([eventId, ev]) => {
            (ev.actions || []).forEach(action => {
                if (action.type === 'dossier' && index[action.id]) {
                    index[action.id].timeline.push({ eventId, year: ev.year, title: ev.title });
                }
            });
        });

        (window.BATTLE_GROUPS || []).forEach(battle => {
            (battle.characters || []).forEach(charId => {
                if (index[charId]) {
                    index[charId].battles.push({
                        battleId: battle.id,
                        name: battle.name,
                        year: battle.year,
                        preview: battle.preview
                    });
                }
            });
        });

        return index;
    }

    function buildTimelineEras() {
        const events = Object.values(window.TIMELINE_EVENTS || {});
        if (!events.length) return [];
        const sorted = [...events].sort((a, b) => parseInt(a.year, 10) - parseInt(b.year, 10));
        const start = 184;
        const end = 280;
        const span = end - start;
        const segments = [];
        let prev = start;

        const eraDefs = [
            { until: 200, faction: '群雄', label: '乱世序幕' },
            { until: 220, faction: '魏', label: '北方一统' },
            { until: 234, faction: '蜀', label: '蜀汉北伐' },
            { until: 265, faction: '吴', label: '三国末期' },
            { until: 280, faction: '群雄', label: '天下重归' }
        ];

        const colors = window.FACTION_COLORS || {};
        eraDefs.forEach(era => {
            const width = ((era.until - prev) / span) * 100;
            if (width > 0) {
                segments.push({
                    from: prev,
                    to: era.until,
                    faction: era.faction,
                    label: era.label,
                    color: colors[era.faction] || '#6B4E3D',
                    width
                });
            }
            prev = era.until;
        });

        return segments;
    }

    function getCharacterGraphFocus(id, hops = 1) {
        const graph = window.RELATION_GRAPH;
        if (!graph || !id) return null;
        const nodeIds = new Set([id]);
        let frontier = [id];
        for (let h = 0; h < hops; h++) {
            const next = [];
            graph.edges.forEach(e => {
                if (frontier.includes(e.from) && !nodeIds.has(e.to)) { nodeIds.add(e.to); next.push(e.to); }
                if (frontier.includes(e.to) && !nodeIds.has(e.from)) { nodeIds.add(e.from); next.push(e.from); }
            });
            frontier = next;
        }
        return {
            nodes: graph.nodes.filter(n => nodeIds.has(n.id)),
            edges: graph.edges.filter(e => nodeIds.has(e.from) && nodeIds.has(e.to))
        };
    }

    function getBattleGraphFocus(battleId) {
        const battle = (window.BATTLE_GROUPS || []).find(b => b.id === battleId);
        if (!battle) return null;
        const ids = new Set(battle.characters || []);
        const graph = window.RELATION_GRAPH;
        if (!graph) return null;
        return {
            nodes: graph.nodes.filter(n => ids.has(n.id)),
            edges: graph.edges.filter(e => ids.has(e.from) && ids.has(e.to))
        };
    }

    function getTimelineYearFocus(year, range = 5) {
        const y = parseInt(year, 10);
        if (Number.isNaN(y)) return null;
        const graph = window.RELATION_GRAPH;
        const index = window.CHARACTER_INDEX || {};
        if (!graph) return null;
        const ids = new Set();
        Object.entries(index).forEach(([id, entry]) => {
            const { birth, death } = entry.life;
            const inLife = (birth == null || birth <= y + range) && (death == null || death >= y - range);
            const inEvent = entry.timeline.some(t => Math.abs(parseInt(t.year, 10) - y) <= range);
            if (inLife || inEvent) ids.add(id);
        });
        return {
            nodes: graph.nodes.filter(n => ids.has(n.id)),
            edges: graph.edges.filter(e => ids.has(e.from) && ids.has(e.to))
        };
    }

    function initSchema() {
        window.RELATION_GRAPH = buildRelationGraph();
        window.CHARACTER_INDEX = buildCharacterIndex();
        window.TIMELINE_ERAS = buildTimelineEras();
        window.SANGUO_SCHEMA = {
            parseRelationParts,
            parseLifeYears,
            buildRelationGraph,
            buildCharacterIndex,
            getCharacterGraphFocus,
            getBattleGraphFocus,
            getTimelineYearFocus,
            version: 1
        };
    }

    initSchema();
})();
// 三国演义：命运档案馆 — Claude AI 问答入口
// 浮动问答窗口，接入 Claude API，深度解读三国问题
// 用户需在设置中填入自己的 Anthropic API Key

(function () {
    'use strict';

    const SYSTEM_PROMPT = `你是「三国演义命运档案馆」的专属学者顾问与 AI 策展人，精通《三国志》(裴注)、《后汉书》《资治通鉴·三国卷》《三国演义》(毛评本)。
你的风格融合了诺兰电影的沉浸感、学术的严谨性，以及对人性的深刻洞察。

回答规则：
- 必须区分演义（小说）与正史（史书）并标注史料来源
- 引用 RAG 检索上下文时注明置信度与出处
- 分析人物心理动机，不只讲故事表面
- 用"电影镜头感"描述关键场景
- 回答简洁有力，控制在400字以内；用户用英文提问则用英文回答并附汉学规范译名
- 适当引用原文名句；文化典故附简短英文注释
- 如遇与三国无关的问题，礼貌引导回三国话题`;

    async function buildSystemWithRag(userText) {
        let ragBlock = '';
        try {
            if (window.SANGUO_RAG?.buildRagContext) {
                ragBlock = await window.SANGUO_RAG.buildRagContext(userText);
            }
        } catch (e) {}
        const persona = window.SANGUO_CURATOR?.getPersona?.() || 'viewer';
        const personaMap = { student: '学生', fan: '史迷', viewer: '影迷' };
        return SYSTEM_PROMPT + `\n\n当前用户画像：${personaMap[persona] || '访客'}。`
            + (ragBlock ? `\n\n【RAG 史料检索】\n${ragBlock}` : '');
    }

    const PRESET_QUESTIONS = [
        '诸葛亮六出祁山注定失败，他为什么还要坚持？',
        '曹操真的是奸雄吗？正史与演义的差距有多大？',
        '如果关羽不失荆州，蜀汉能统一天下吗？',
        '司马懿为什么在诸葛亮面前始终不敢正面决战？',
        '赤壁之战曹操真的输在骄傲和瘟疫，而不是火攻？',
        '魏延的子午谷奇谋如果被采纳，历史会改变吗？',
    ];

    let apiKey = localStorage.getItem('sanguo-ai-key') || '';
    let chatHistory = [];
    let isOpen = false;

    // ── UI创建 ────────────────────────────────────────────────────
    function createWidget() {
        // 浮动按钮
        const fab = document.createElement('button');
        fab.id = 'ai-fab';
        fab.type = 'button';
        fab.innerHTML = `<span style="font-size:20px">🤖</span>`;
        fab.setAttribute('aria-label', '三国AI问答');
        fab.style.cssText = [
            'position:fixed', 'bottom:90px', 'right:20px', 'z-index:60',
            'width:52px', 'height:52px', 'border-radius:50%',
            'background:linear-gradient(135deg,#C5A26E,#8C5A3A)',
            'border:none', 'cursor:pointer', 'display:flex',
            'align-items:center', 'justify-content:center',
            'box-shadow:0 4px 20px rgba(197,162,110,.4)',
            'transition:transform .2s,box-shadow .2s',
        ].join(';');
        fab.addEventListener('mouseenter', () => {
            fab.style.transform = 'scale(1.1)';
            fab.style.boxShadow = '0 6px 28px rgba(197,162,110,.6)';
        });
        fab.addEventListener('mouseleave', () => {
            fab.style.transform = '';
            fab.style.boxShadow = '0 4px 20px rgba(197,162,110,.4)';
        });
        fab.addEventListener('click', toggleChat);
        document.body.appendChild(fab);

        // 聊天窗口
        const panel = document.createElement('div');
        panel.id = 'ai-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', '三国AI问答');
        panel.style.cssText = [
            'position:fixed', 'bottom:155px', 'right:20px', 'z-index:60',
            'width:380px', 'max-width:calc(100vw - 40px)',
            'background:#0D0D0D', 'border:1px solid rgba(197,162,110,.25)',
            'border-radius:20px',
            'box-shadow:0 20px 60px rgba(0,0,0,.8)',
            'display:none', 'flex-direction:column',
            'max-height:520px', 'overflow:hidden',
            'font-family:"Noto Sans SC",system-ui,sans-serif',
        ].join(';');

        panel.innerHTML = `
            <!-- 头部 -->
            <div style="padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.08);display:flex;align-items:center;justify-content:space-between">
                <div style="display:flex;align-items:center;gap:10px">
                    <div style="width:8px;height:8px;border-radius:50%;background:#C5A26E;box-shadow:0 0 6px #C5A26E" id="ai-status-dot"></div>
                    <div>
                        <div style="color:#C5A26E;font-size:13px;font-weight:600">三国学者 · AI顾问</div>
                        <div style="color:rgba(255,255,255,.35);font-size:10px">由 Claude Sonnet 驱动</div>
                    </div>
                </div>
                <div style="display:flex;gap:8px;align-items:center">
                    <button type="button" id="ai-key-btn" title="设置API Key"
                            style="color:rgba(255,255,255,.4);font-size:16px;background:none;border:none;cursor:pointer;padding:4px">⚙</button>
                    <button type="button" id="ai-clear-btn" title="清空对话"
                            style="color:rgba(255,255,255,.4);font-size:14px;background:none;border:none;cursor:pointer;padding:4px">↺</button>
                    <button type="button" onclick="document.getElementById('ai-panel').style.display='none'"
                            style="color:rgba(255,255,255,.3);font-size:20px;background:none;border:none;cursor:pointer;line-height:1;padding:2px 4px">×</button>
                </div>
            </div>

            <!-- API Key 设置区 -->
            <div id="ai-key-setup" style="display:${apiKey ? 'none' : 'block'};padding:16px;border-bottom:1px solid rgba(255,255,255,.08)">
                <div style="color:#C5A26E;font-size:11px;margin-bottom:8px;letter-spacing:2px">ANTHROPIC API KEY</div>
                <div style="display:flex;gap:8px">
                    <input type="password" id="ai-key-input" placeholder="sk-ant-..."
                           style="flex:1;background:#1a1a1a;border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:8px 12px;color:white;font-size:12px;outline:none"
                           value="${apiKey}">
                    <button type="button" id="ai-key-save"
                            style="background:#C5A26E;color:#000;border:none;border-radius:8px;padding:8px 14px;font-size:12px;cursor:pointer;font-weight:600">
                        保存
                    </button>
                </div>
                <div style="color:rgba(255,255,255,.3);font-size:10px;margin-top:6px">
                    API Key 仅存储在您本地浏览器，不会发送到第三方服务器
                </div>
            </div>

            <!-- 消息区 -->
            <div id="ai-messages" style="flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;min-height:160px">
                <div class="ai-welcome" style="text-align:center;padding:20px 10px">
                    <div style="color:#C5A26E;font-size:15px;font-family:Georgia,serif;margin-bottom:8px">「运筹帷幄之中，决胜千里之外」</div>
                    <div style="color:rgba(255,255,255,.45);font-size:12px">向三国学者提问，深度解读演义与正史</div>
                </div>
            </div>

            <!-- 预设问题 -->
            <div id="ai-presets" style="padding:8px 14px;border-top:1px solid rgba(255,255,255,.06);overflow-x:auto;white-space:nowrap;display:flex;gap:6px">
                ${PRESET_QUESTIONS.map(q => `
                    <button type="button" class="ai-preset-btn"
                        style="background:rgba(197,162,110,.08);border:1px solid rgba(197,162,110,.2);border-radius:20px;
                               color:rgba(197,162,110,.85);font-size:10px;padding:5px 12px;cursor:pointer;white-space:nowrap;
                               transition:background .2s;flex-shrink:0"
                        onclick="window.aiAskPreset(this.dataset.q)" data-q="${q.replace(/"/g, '&quot;')}"
                        onmouseenter="this.style.background='rgba(197,162,110,.18)'"
                        onmouseleave="this.style.background='rgba(197,162,110,.08)'"
                    >${q.length > 18 ? q.slice(0, 18) + '…' : q}</button>`).join('')}
            </div>

            <!-- 输入区 -->
            <div style="padding:12px 14px;border-top:1px solid rgba(255,255,255,.08);display:flex;gap:8px">
                <input type="text" id="ai-input" placeholder="向三国学者提问…"
                       style="flex:1;background:#1a1a1a;border:1px solid rgba(255,255,255,.12);border-radius:12px;
                              padding:10px 14px;color:white;font-size:13px;outline:none;font-family:inherit"
                       autocomplete="off" maxlength="300">
                <button type="button" id="ai-send"
                        style="background:#C5A26E;color:#000;border:none;border-radius:12px;
                               padding:10px 16px;font-size:13px;cursor:pointer;font-weight:600;
                               transition:opacity .2s;white-space:nowrap">
                    发问
                </button>
            </div>`;

        document.body.appendChild(panel);

        // 绑定事件
        document.getElementById('ai-key-save').addEventListener('click', () => {
            const k = document.getElementById('ai-key-input').value.trim();
            if (k) {
                apiKey = k;
                localStorage.setItem('sanguo-ai-key', k);
                document.getElementById('ai-key-setup').style.display = 'none';
                window.showToast?.('API Key 已保存，可以开始提问');
            }
        });

        document.getElementById('ai-key-btn').addEventListener('click', () => {
            const setup = document.getElementById('ai-key-setup');
            setup.style.display = setup.style.display === 'none' ? 'block' : 'none';
        });

        document.getElementById('ai-clear-btn').addEventListener('click', () => {
            chatHistory = [];
            const msgs = document.getElementById('ai-messages');
            msgs.innerHTML = `<div style="text-align:center;padding:20px 10px">
                <div style="color:#C5A26E;font-size:14px;font-family:Georgia,serif">对话已清空</div>
            </div>`;
        });

        document.getElementById('ai-send').addEventListener('click', sendMessage);
        document.getElementById('ai-input').addEventListener('keydown', e => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
        });
    }

    function toggleChat() {
        const panel = document.getElementById('ai-panel');
        isOpen = !isOpen;
        panel.style.display = isOpen ? 'flex' : 'none';
        if (isOpen) document.getElementById('ai-input')?.focus();
    }

    // ── 消息渲染 ──────────────────────────────────────────────────
    function addMessage(role, content, isLoading = false) {
        const msgs = document.getElementById('ai-messages');
        // 清空欢迎语
        const welcome = msgs.querySelector('.ai-welcome');
        if (welcome) welcome.remove();

        const div = document.createElement('div');
        div.style.cssText = `display:flex;gap:8px;align-items:flex-start;${role === 'user' ? 'flex-direction:row-reverse' : ''}`;

        const avatar = document.createElement('div');
        avatar.style.cssText = `width:28px;height:28px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:13px;
            ${role === 'user'
                ? 'background:rgba(197,162,110,.2);color:#C5A26E;border:1px solid rgba(197,162,110,.3)'
                : 'background:rgba(30,20,10,.8);color:#C5A26E;border:1px solid rgba(197,162,110,.2)'}`;
        avatar.textContent = role === 'user' ? '你' : '📜';

        const bubble = document.createElement('div');
        bubble.style.cssText = `max-width:82%;padding:10px 14px;border-radius:12px;font-size:13px;line-height:1.65;
            ${role === 'user'
                ? 'background:rgba(197,162,110,.12);color:rgba(255,255,255,.85);border:1px solid rgba(197,162,110,.2);border-radius:12px 2px 12px 12px'
                : 'background:#161616;color:rgba(220,210,195,.9);border:1px solid rgba(255,255,255,.08);border-radius:2px 12px 12px 12px'}`;

        if (isLoading) {
            bubble.innerHTML = `<span class="ai-dots" style="display:inline-flex;gap:4px">
                <span style="animation:ai-blink 1s .0s infinite;width:6px;height:6px;background:#C5A26E;border-radius:50%;display:inline-block"></span>
                <span style="animation:ai-blink 1s .2s infinite;width:6px;height:6px;background:#C5A26E;border-radius:50%;display:inline-block"></span>
                <span style="animation:ai-blink 1s .4s infinite;width:6px;height:6px;background:#C5A26E;border-radius:50%;display:inline-block"></span>
            </span>`;
        } else {
            bubble.innerHTML = content.replace(/\n/g, '<br>');
        }

        div.appendChild(avatar);
        div.appendChild(bubble);
        msgs.appendChild(div);
        msgs.scrollTop = msgs.scrollHeight;
        return bubble;
    }

    // ── 发送消息 ──────────────────────────────────────────────────
    async function sendMessage() {
        if (!apiKey) {
            document.getElementById('ai-key-setup').style.display = 'block';
            window.showToast?.('请先设置 Anthropic API Key');
            return;
        }

        const input = document.getElementById('ai-input');
        const text = input.value.trim();
        if (!text) return;

        input.value = '';
        document.getElementById('ai-send').disabled = true;

        addMessage('user', text);
        chatHistory.push({ role: 'user', content: text });

        const loadingBubble = addMessage('assistant', '', true);

        try {
            const system = await buildSystemWithRag(text);
            const response = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': apiKey,
                    'anthropic-version': '2023-06-01',
                    'anthropic-dangerous-direct-browser-calls': 'true'
                },
                body: JSON.stringify({
                    model: 'claude-sonnet-4-6',
                    max_tokens: 800,
                    system,
                    messages: chatHistory
                })
            });

            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(err.error?.message || `HTTP ${response.status}`);
            }

            const data = await response.json();
            const reply = data.content?.[0]?.text || '暂无回应';

            loadingBubble.innerHTML = reply.replace(/\n/g, '<br>');
            chatHistory.push({ role: 'assistant', content: reply });

            // 限制历史记录长度
            if (chatHistory.length > 20) chatHistory = chatHistory.slice(-20);

        } catch (err) {
            console.error('AI error:', err);
            const msg = err.message.includes('401')
                ? 'API Key 无效，请重新设置'
                : err.message.includes('network') || err.message.includes('fetch')
                ? '网络连接失败，请检查网络'
                : `请求失败：${err.message}`;
            loadingBubble.innerHTML = `<span style="color:#cc4444">${msg}</span>`;
        }

        document.getElementById('ai-send').disabled = false;
        document.getElementById('ai-input').focus();
    }

    window.aiAskPreset = function (q) {
        const input = document.getElementById('ai-input');
        if (input) {
            input.value = q;
            sendMessage();
        }
    };

    // ── 注入CSS动画 ──────────────────────────────────────────────
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ai-blink {
            0%, 100% { opacity: .3; transform: scale(.8); }
            50% { opacity: 1; transform: scale(1.2); }
        }
        #ai-messages::-webkit-scrollbar { width: 4px; }
        #ai-messages::-webkit-scrollbar-thumb { background: rgba(197,162,110,.3); border-radius: 2px; }
        #ai-input:focus { border-color: rgba(197,162,110,.5) !important; }
        #ai-key-input:focus { border-color: rgba(197,162,110,.5) !important; }
    `;
    document.head.appendChild(style);

    // ── 初始化 ────────────────────────────────────────────────────
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createWidget);
    } else {
        createWidget();
    }

    window.toggleAIChat = toggleChat;
})();

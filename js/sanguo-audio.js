// 三国演义：命运档案馆 — 背景音乐
// John Dreamer - Brotherhood

(function () {
    'use strict';

    const BGM_SRC = 'assets/audio/brotherhood.mp3';
    const STORAGE_KEY = 'sanguo-bgm';
    const TARGET_VOLUME = 0.45;

    let audio = null;
    let toggleBtn = null;
    let isPlaying = false;
    let unlockBound = false;

    function getAudio() {
        if (!audio) {
            audio = document.getElementById('bgm-audio');
            if (!audio) {
                audio = document.createElement('audio');
                audio.id = 'bgm-audio';
                audio.loop = true;
                audio.preload = 'auto';
                audio.src = BGM_SRC;
                document.body.appendChild(audio);
            } else if (!audio.getAttribute('src') && !audio.querySelector('source')) {
                audio.src = BGM_SRC;
            }
        }
        return audio;
    }

    function isToggleTarget(target) {
        return !!(target && target.closest && target.closest('#bgm-toggle'));
    }

    function updateToggleUI(playing) {
        if (!toggleBtn) toggleBtn = document.getElementById('bgm-toggle');
        if (!toggleBtn) return;
        const icon = toggleBtn.querySelector('.sg-icon');
        toggleBtn.classList.toggle('is-playing', playing);
        toggleBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
        toggleBtn.title = playing ? '关闭背景音乐 · Brotherhood' : '开启背景音乐 · Brotherhood';
        if (icon) {
            icon.classList.toggle('sg-icon-volume-on', playing);
            icon.classList.toggle('sg-icon-volume-off', !playing);
        }
    }

    function shouldAutoPlay() {
        return localStorage.getItem(STORAGE_KEY) !== 'off';
    }

    function bindAudioErrors() {
        const el = getAudio();
        if (!el || el.dataset.errorsBound) return;
        el.dataset.errorsBound = '1';
        el.addEventListener('error', () => {
            isPlaying = false;
            updateToggleUI(false);
            console.warn('[sanguo-bgm] 音频加载失败:', el.error, BGM_SRC);
            window.showToast?.('背景音乐加载失败，请刷新页面重试');
        });
    }

    function waitUntilReady(el) {
        if (el.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
            return Promise.resolve();
        }
        return new Promise((resolve, reject) => {
            const onReady = () => cleanup() || resolve();
            const onError = () => cleanup() || reject(el.error || new Error('audio load failed'));
            const cleanup = () => {
                el.removeEventListener('canplay', onReady);
                el.removeEventListener('error', onError);
            };
            el.addEventListener('canplay', onReady, { once: true });
            el.addEventListener('error', onError, { once: true });
            el.load();
        });
    }

    async function play() {
        const el = getAudio();
        if (!el) return false;

        try {
            await waitUntilReady(el);
            el.muted = false;
            el.volume = TARGET_VOLUME;
            await el.play();
            isPlaying = true;
            updateToggleUI(true);
            localStorage.setItem(STORAGE_KEY, 'on');
            unbindUnlock();
            return true;
        } catch (e) {
            console.warn('[sanguo-bgm] 播放失败:', e);
            isPlaying = false;
            updateToggleUI(false);
            return false;
        }
    }

    function pause() {
        const el = getAudio();
        if (!el) return;
        el.pause();
        isPlaying = false;
        updateToggleUI(false);
        localStorage.setItem(STORAGE_KEY, 'off');
        unbindUnlock();
    }

    function toggle() {
        isPlaying ? pause() : play();
    }

    function unbindUnlock() {
        if (!unlockBound) return;
        document.removeEventListener('pointerdown', onUnlock, true);
        document.removeEventListener('keydown', onUnlock, true);
        unlockBound = false;
    }

    function onUnlock(e) {
        if (isToggleTarget(e.target)) return;
        if (!shouldAutoPlay() || isPlaying) {
            unbindUnlock();
            return;
        }
        unbindUnlock();
        play();
    }

    function bindUnlock() {
        if (unlockBound || isPlaying || !shouldAutoPlay()) return;
        unlockBound = true;
        document.addEventListener('pointerdown', onUnlock, true);
        document.addEventListener('keydown', onUnlock, true);
    }

    async function tryAutoplay() {
        if (!shouldAutoPlay()) {
            updateToggleUI(false);
            return;
        }
        const ok = await play();
        if (!ok) bindUnlock();
    }

    function bindToggle() {
        toggleBtn = document.getElementById('bgm-toggle');
        if (!toggleBtn) return;
        toggleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggle();
        });
    }

    function init() {
        bindAudioErrors();
        bindToggle();
        updateToggleUI(false);
        tryAutoplay();
        window.addEventListener('load', () => {
            if (!isPlaying && shouldAutoPlay()) tryAutoplay();
        });
    }

    // 兼容影院/策展模块旧 API
    window.sanguo_audio = {
        play,
        pause,
        toggle,
        enable: play,
        disable: pause,
        setMode: () => {}
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
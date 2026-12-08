/* ==========================================
   헬피엔딩: 대학생 생존 시뮬레이션 - game.js
   ========================================== */

function getInitialState() {
    return {
        week: 1,
        isWeekend: false,
        gpa: 3.5,
        money: 300000,
        mental: 80,
        ap: 2,
        trait: null
    };
}

let state = getInitialState();

const minigameList = {
    study: [
        { id: 'aim', name: '🎯 집중력 마우스 에임', desc: '나타나는 타겟을 빠르게 클릭하여 학점 소폭 상승' },
        { id: 'memory', name: '🔢 전공 서적 번호 기억', desc: '반짝이는 순서를 기억해 입력하는 기억력 게임' },
        { id: 'pdf', name: '💻 코딩 과제 벼락치기', desc: '초록 구간 타이밍 바 맞추기 (학점 상승)' }
    ],
    work: [
        { id: 'barcode', name: '🛒 편의점 바코드 스캔', desc: '제한 시간 내에 버튼을 빠르게 연타 (학점 -0.06)' },
        { id: 'box', name: '📦 물류창고 상자 분류', desc: '지시사항에 맞춰 좌우 버튼 빠르게 분류 (학점 -0.08)' },
        { id: 'cafe', name: '☕ 카페 주문 반응속도', desc: '불이 켜진 음료 버튼을 빠르게 클릭 (학점 -0.06)' }
    ]
};

/* BGM & 효과음 설정 */
let bgmVolume = 0.3;
let isBgmPlaying = false;
let bgmEnabledByDefault = true;

let sfxEnabled = true;
let sfxVolume = 1.0;

function applyBgmVolume(audio) {
    if (audio) {
        audio.volume = bgmVolume;
    }
}

function syncSettingsUI() {
    const sfxBtn = document.getElementById('sfx-toggle-btn');
    if (sfxBtn) {
        sfxBtn.innerText = sfxEnabled ? 'ON' : 'OFF';
        sfxBtn.classList.toggle('on', sfxEnabled);
        sfxBtn.classList.toggle('off', !sfxEnabled);
    }

    const sfxSlider = document.getElementById('sfx-volume-slider');
    const sfxVal = document.getElementById('sfx-volume-val');
    const sfxPercent = Math.round(sfxVolume * 100);
    if (sfxSlider) sfxSlider.value = sfxPercent;
    if (sfxVal) sfxVal.innerText = `${sfxPercent}%`;

    const bgmSlider = document.getElementById('bgm-volume-slider');
    const bgmVal = document.getElementById('bgm-volume-val');
    const bgmPercent = Math.round(bgmVolume * 100);
    if (bgmSlider) bgmSlider.value = bgmPercent;
    if (bgmVal) bgmVal.innerText = `${bgmPercent}%`;

    const headerBgmBtn = document.getElementById('bgm-toggle-btn');
    if (headerBgmBtn) {
        if (isBgmPlaying) {
            headerBgmBtn.innerText = '🎵 BGM ON';
            headerBgmBtn.classList.add('playing');
        } else {
            headerBgmBtn.innerText = '🎵 BGM OFF';
            headerBgmBtn.classList.remove('playing');
        }
    }
}

function startBgmIfEnabled() {
    const audio = document.getElementById('bgm-audio');
    if (!audio || !bgmEnabledByDefault || isBgmPlaying) return;

    applyBgmVolume(audio);
    audio.play().then(() => {
        isBgmPlaying = true;
        syncSettingsUI();
    }).catch(() => {});
}

function toggleBgm() {
    const audio = document.getElementById('bgm-audio');
    if (!audio) return;

    applyBgmVolume(audio);

    if (!isBgmPlaying) {
        bgmEnabledByDefault = true;
        audio.play().then(() => {
            isBgmPlaying = true;
            syncSettingsUI();
        }).catch(() => {
            addLog('⚠️ BGM 파일(assets/bgm.mp3)이 없거나 재생이 차단되었습니다.');
        });
    } else {
        bgmEnabledByDefault = false;
        audio.pause();
        isBgmPlaying = false;
        syncSettingsUI();
    }
}

function toggleSfx() {
    sfxEnabled = !sfxEnabled;
    syncSettingsUI();
    if (sfxEnabled) {
        playCuteSound('pop');
    }
}

function setSfxVolume(val) {
    const num = Math.max(0, Math.min(100, Number(val)));
    sfxVolume = num / 100;
    syncSettingsUI();
    if (sfxEnabled && sfxVolume > 0) {
        playCuteSound('pop');
    }
}

function setBgmVolume(val) {
    const num = Math.max(0, Math.min(100, Number(val)));
    bgmVolume = num / 100;
    applyBgmVolume(document.getElementById('bgm-audio'));
    syncSettingsUI();
}

function selectTrait(type) {
    startBgmIfEnabled();
    playCuteSound('fanfare');
    state.trait = type;
    const label = type === 'study' ? '📚 벼락치기형' : type === 'work' ? '💰 알바왕형' : '🧠 멘탈갑형';
    document.getElementById('modal-trait').style.display = 'none';
    addLog(`✨ [성향 장착] ${label} 특성이 활성화되었습니다!`);
    updateUI();
}

function playCuteSound(type = 'pop') {
    if (!sfxEnabled || sfxVolume <= 0) return;
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        if (type === 'pop') {
            osc.frequency.setValueAtTime(400, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.08);
            gain.gain.setValueAtTime(0.2 * sfxVolume, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
            osc.start();
            osc.stop(ctx.currentTime + 0.08);
        } else if (type === 'fanfare') {
            osc.frequency.setValueAtTime(523.25, ctx.currentTime);
            osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08);
            osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16);
            gain.gain.setValueAtTime(0.16 * sfxVolume, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
            osc.start();
            osc.stop(ctx.currentTime + 0.3);
        }
    } catch (e) {}
}

function floatStat(id, text, isPos) {
    const parent = document.getElementById(id);
    if (!parent) return;
    const el = document.createElement('div');
    el.className = `float-text ${isPos ? 'plus' : 'minus'}`;
    el.innerText = text;
    parent.appendChild(el);
    setTimeout(() => el.remove(), 1000);
}

function updateUI() {
    document.getElementById('turn-badge').innerText = `${state.week}주차 (${state.isWeekend ? '주말' : '평일'})`;
    document.getElementById('val-gpa').innerText = state.gpa.toFixed(2);
    document.getElementById('val-money').innerText = `${state.money.toLocaleString()}원`;
    document.getElementById('val-mental').innerText = `${state.mental}%`;
    document.getElementById('val-ap').innerText = `${state.ap}`;

    const weekdayGrid = document.getElementById('action-weekday');
    const weekendGrid = document.getElementById('action-weekend');
    if (state.isWeekend) {
        weekdayGrid.style.display = 'none';
        weekendGrid.style.display = 'grid';
    } else {
        weekdayGrid.style.display = 'grid';
        weekendGrid.style.display = 'none';
    }

    const cramBtn = document.getElementById('cram-btn');
    if (cramBtn) {
        cramBtn.style.display = (!state.isWeekend && state.week === 7) ? 'block' : 'none';
    }

    const screen = document.querySelector('.screen');
    const banner = document.getElementById('crisis-banner');
    if (state.mental <= 30) {
        screen.classList.add('crisis-mode');
        if (banner) banner.style.display = 'block';
    } else {
        screen.classList.remove('crisis-mode');
        if (banner) banner.style.display = 'none';
    }

    const mainCharLayer = document.getElementById('main-character-layer');
    let av = '😊', st = '건강함';
    if (state.mental < 40) {
        av = '😱';
        st = '멘탈 붕괴 직전';
        if (mainCharLayer) mainCharLayer.style.backgroundImage = "url('images/char_crisis.png')";
    } else if (state.mental < 70) {
        av = '😐';
        st = '피곤함';
        if (mainCharLayer) mainCharLayer.style.backgroundImage = "url('images/char_tired.png')";
    } else {
        av = '😊';
        st = '건강함';
        if (mainCharLayer) mainCharLayer.style.backgroundImage = "url('images/char_normal.png')";
    }

    document.getElementById('user-status').innerText = st;
    document.getElementById('user-avatar').innerText = av;
}

function addLog(msg) {
    const box = document.getElementById('story-log');
    box.innerHTML += `<div class="log-msg">> ${msg}</div>`;
    box.scrollTop = box.scrollHeight;
}

function showModal(t, d) {
    document.getElementById('m-title').innerText = t;
    document.getElementById('m-desc').innerText = d;
    document.getElementById('modal-event').style.display = 'flex';
}
function closeModal() {
    playCuteSound('pop');
    document.getElementById('modal-event').style.display = 'none';
}

function showSnsModal(tag, title, desc) {
    document.getElementById('sns-tag').innerText = tag;
    document.getElementById('sns-title').innerText = title;
    document.getElementById('sns-desc').innerText = desc;
    document.getElementById('modal-sns').style.display = 'flex';
}
function closeSnsModal() {
    playCuteSound('pop');
    document.getElementById('modal-sns').style.display = 'none';
}

function actionCram() {
    if (state.ap <= 0) return;
    playCuteSound('fanfare');
    state.ap--;
    state.mental = Math.max(0, state.mental - 50);
    state.gpa = Math.min(4.5, state.gpa + 0.35);
    floatStat('card-gpa', '+0.35', true);
    floatStat('card-mental', '-50%', false);
    showModal('🔥 영혼을 갈아 넣은 벼락치기!', '밤을 새워 학점을 크게 올렸지만 멘탈이 크게 깎였습니다.');
    addLog('🔥 7주차 밤샘 벼락치기 강행 (학점 +0.35, 멘탈 -50%)');
    checkAPAndTurn();
}

function openMinigameSelect(category) {
    if (state.ap <= 0) {
        addLog('⚠️ 행동력을 모두 소모했습니다! 다음 단계로 넘어갑니다.');
        nextPhase();
        return;
    }
    playCuteSound('pop');

    const title = document.getElementById('modal-title');
    const desc = document.getElementById('modal-desc');
    const container = document.getElementById('minigame-options');

    title.innerText = category === 'study' ? '📖 공부 활동 선택' : '💰 알바 활동 선택';
    desc.innerText = '원하는 방식을 선택하세요!';
    container.innerHTML = '';

    minigameList[category].forEach(game => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'modal-btn';
        btn.style.textAlign = 'left';
        btn.innerHTML = `<strong>${game.name}</strong><br><span style="font-size:11px; font-weight:normal; opacity:0.9;">${game.desc}</span>`;
        btn.onclick = () => startSpecificMinigame(game.id);
        container.appendChild(btn);
    });

    document.getElementById('modal-minigame-select').style.display = 'flex';
}

function closeMinigameModal() {
    playCuteSound('pop');
    document.getElementById('modal-minigame-select').style.display = 'none';
}

function startSpecificMinigame(gameId) {
    closeMinigameModal();
    switch (gameId) {
        case 'aim': openAimGame(); break;
        case 'memory': openMemoryGame(); break;
        case 'pdf': openStudyMiniGame(); break;
        case 'barcode': openWorkMiniGame(); break;
        case 'box': weekendWork(); break;
        case 'cafe': openCafeGame(); break;
    }
}

function checkAPAndTurn() {
    updateUI();
    if (state.ap <= 0) {
        if (!state.isWeekend) {
            addLog('⚠️ 평일 행동력을 모두 소모했습니다! 주말로 전환됩니다.');
            setTimeout(() => nextPhase(), 500);
        } else {
            addLog('⚠️ 주말 활동을 완료했습니다! 다음 주차로 넘어갑니다.');
            setTimeout(() => nextPhase(), 500);
        }
    }
}

/* 1. 집중력 에임 */
let aimClicks = 0, aimTimer = null, aimTimeLeft = 3.0;
function openAimGame() {
    document.getElementById('modal-aim-game').style.display = 'flex';
    aimClicks = 0;
    aimTimeLeft = 3.0;
    document.getElementById('aim-timer').innerText = '3.0';
    spawnAimTarget();
    clearInterval(aimTimer);
    aimTimer = setInterval(() => {
        aimTimeLeft -= 0.1;
        document.getElementById('aim-timer').innerText = Math.max(0, aimTimeLeft).toFixed(1);
        if (aimTimeLeft <= 0) {
            clearInterval(aimTimer);
            document.getElementById('modal-aim-game').style.display = 'none';
            state.ap--;
            state.gpa = Math.min(4.5, state.gpa + 0.02);
            floatStat('card-gpa', '+0.02', true);
            showModal('⏰ 시간 초과!', '소소한 성과만 얻었습니다. (학점 +0.02)');
            checkAPAndTurn();
        }
    }, 100);
}
function spawnAimTarget() {
    if (aimClicks >= 3) {
        clearInterval(aimTimer);
        document.getElementById('modal-aim-game').style.display = 'none';
        state.ap--;
        playCuteSound('fanfare');
        const gain = 0.08 + (state.trait === 'study' ? 0.03 : 0);
        state.gpa = Math.min(4.5, state.gpa + gain);
        floatStat('card-gpa', `+${gain.toFixed(2)}`, true);
        showModal('🎯 에임 집중 성공!', `학점이 조금 올랐습니다! (+${gain.toFixed(2)})`);
        checkAPAndTurn();
        return;
    }
    const target = document.getElementById('aim-target');
    const container = document.getElementById('aim-container');
    target.style.left = Math.floor(Math.random() * Math.max(10, container.clientWidth - 48)) + 'px';
    target.style.top = Math.floor(Math.random() * Math.max(10, container.clientHeight - 48)) + 'px';
    target.style.display = 'flex';
}
function clickAimTarget() {
    playCuteSound('pop');
    aimClicks++;
    spawnAimTarget();
}

/* 2. 전공 서적 번호 기억 */
let memorySequence = [], playerMemoryIndex = 0, isMemoryShowing = false;
function openMemoryGame() {
    document.getElementById('modal-memory-game').style.display = 'flex';
    memorySequence = [];
    playerMemoryIndex = 0;
    isMemoryShowing = true;
    for (let i = 0; i < 6; i++) {
        const el = document.getElementById(`mem-${i}`);
        if (el) el.classList.remove('highlight');
    }
    for (let i = 0; i < 3; i++) {
        memorySequence.push(Math.floor(Math.random() * 6));
    }
    playMemorySequence();
}
function playMemorySequence() {
    let i = 0;
    isMemoryShowing = true;
    const interval = setInterval(() => {
        for (let k = 0; k < 6; k++) {
            const prev = document.getElementById(`mem-${k}`);
            if (prev) prev.classList.remove('highlight');
        }
        if (i < memorySequence.length) {
            const targetIdx = memorySequence[i];
            const btn = document.getElementById(`mem-${targetIdx}`);
            playCuteSound('pop');
            if (btn) {
                btn.classList.add('highlight');
                setTimeout(() => btn.classList.remove('highlight'), 420);
            }
            i++;
        } else {
            clearInterval(interval);
            isMemoryShowing = false;
            playerMemoryIndex = 0;
        }
    }, 650);
}
function clickMemoryBtn(num) {
    if (isMemoryShowing) return;
    playCuteSound('pop');
    const btn = document.getElementById(`mem-${num}`);
    if (btn) {
        btn.classList.add('highlight');
        setTimeout(() => btn.classList.remove('highlight'), 220);
    }
    if (num === memorySequence[playerMemoryIndex]) {
        playerMemoryIndex++;
        if (playerMemoryIndex >= memorySequence.length) {
            document.getElementById('modal-memory-game').style.display = 'none';
            state.ap--;
            playCuteSound('fanfare');
            const gain = 0.07 + (state.trait === 'study' ? 0.03 : 0);
            state.gpa = Math.min(4.5, state.gpa + gain);
            floatStat('card-gpa', `+${gain.toFixed(2)}`, true);
            showModal('🧠 기억력 성공!', `순서를 정확히 기억해 학점이 올랐습니다! (+${gain.toFixed(2)})`);
            checkAPAndTurn();
        }
    } else {
        document.getElementById('modal-memory-game').style.display = 'none';
        state.ap--;
        playCuteSound('pop');
        state.gpa = Math.min(4.5, state.gpa + 0.02);
        floatStat('card-gpa', '+0.02', true);
        showModal('❌ 순서가 틀렸어요!', `정답: ${memorySequence.map(n => n + 1).join(' → ')} (학점 +0.02)`);
        checkAPAndTurn();
    }
}

/* 3. 코딩 과제 벼락치기 (타이밍 바) */
let sPos = 0, sDir = 3.2, sAnim = null, sActive = false;
function openStudyMiniGame() {
    document.getElementById('modal-study-game').style.display = 'flex';
    sPos = 0;
    sDir = 3.2;
    sActive = true;
    cancelAnimationFrame(sAnim);
    loopStudy();
}
function loopStudy() {
    if (!sActive) return;
    sPos += sDir;
    if (sPos >= 92) { sPos = 92; sDir = -Math.abs(sDir); }
    else if (sPos <= 0) { sPos = 0; sDir = Math.abs(sDir); }
    const bar = document.getElementById('study-bar');
    if (bar) bar.style.left = sPos + '%';
    sAnim = requestAnimationFrame(loopStudy);
}
function stopStudyGame() {
    if (!sActive) return;
    sActive = false;
    cancelAnimationFrame(sAnim);
    document.getElementById('modal-study-game').style.display = 'none';
    state.ap--;
    const isHit = (sPos >= 40 && sPos <= 66);
    const gain = (isHit ? 0.10 : 0.02) + (state.trait === 'study' ? 0.03 : 0);
    state.gpa = Math.min(4.5, state.gpa + gain);
    floatStat('card-gpa', `+${gain.toFixed(2)}`, true);
    playCuteSound(isHit ? 'fanfare' : 'pop');
    showModal(
        isHit ? '💻 타이밍 완벽 적중!' : '😅 타이밍 빗나감...',
        isHit ? `초록 구간 적중! 학점 +${gain.toFixed(2)}` : `아쉽게 구간을 놓쳤습니다. 학점 +${gain.toFixed(2)}`
    );
    checkAPAndTurn();
}

/* 4. 편의점 바코드 연타 */
let currentTaps = 0, tapTimer = null, timeLeft = 3.0;
function openWorkMiniGame() {
    document.getElementById('modal-work-game').style.display = 'flex';
    currentTaps = 0;
    timeLeft = 3.0;
    document.getElementById('tap-count').innerText = '0 / 5';
    document.getElementById('tap-fill').style.width = '0%';
    clearInterval(tapTimer);
    tapTimer = setInterval(() => {
        timeLeft -= 0.1;
        document.getElementById('tap-timer').innerText = Math.max(0, timeLeft).toFixed(1);
        if (timeLeft <= 0) {
            clearInterval(tapTimer);
            finishWorkGame(false);
        }
    }, 100);
}
function doTapWork() {
    playCuteSound('pop');
    currentTaps++;
    document.getElementById('tap-count').innerText = `${currentTaps} / 5`;
    document.getElementById('tap-fill').style.width = `${(currentTaps / 5) * 100}%`;
    if (currentTaps >= 5) {
        clearInterval(tapTimer);
        finishWorkGame(true);
    }
}
function finishWorkGame(isSuccess) {
    document.getElementById('modal-work-game').style.display = 'none';
    state.ap--;
    const totalMoney = (isSuccess ? 150000 : 80000) + (state.trait === 'work' ? 40000 : 0);
    const gpaDrop = 0.06;
    state.money += totalMoney;
    state.gpa = Math.max(0.0, state.gpa - gpaDrop);
    floatStat('card-gpa', `-${gpaDrop.toFixed(2)}`, false);
    playCuteSound(isSuccess ? 'fanfare' : 'pop');
    showModal(
        isSuccess ? '⚡ 연타 성공!' : '⏰ 시간 초과...',
        `수당을 챙겼습니다! (+${totalMoney.toLocaleString()}원 / 학점 -${gpaDrop.toFixed(2)})`
    );
    checkAPAndTurn();
}

/* 5. 물류창고 분류 */
let boxTargetType = 'left', currentBoxScore = 0, boxTimer = null, boxTimeLeft = 4.0;
function weekendWork() {
    playCuteSound('pop');
    document.getElementById('modal-weekend-work-game').style.display = 'flex';
    currentBoxScore = 0;
    boxTimeLeft = 4.0;
    nextBoxTarget();
    clearInterval(boxTimer);
    boxTimer = setInterval(() => {
        boxTimeLeft -= 0.1;
        document.getElementById('box-timer').innerText = Math.max(0, boxTimeLeft).toFixed(1);
        if (boxTimeLeft <= 0) {
            clearInterval(boxTimer);
            finishWeekendWorkGame(false);
        }
    }, 100);
}
function nextBoxTarget() {
    boxTargetType = Math.random() < 0.5 ? 'left' : 'right';
    document.getElementById('box-type-display').innerText = boxTargetType === 'left' ? '📦 일반 물품 (왼쪽!)' : '❄️ 신선 식품 (오른쪽!)';
}
function checkBoxSort(type) {
    playCuteSound('pop');
    if (type === boxTargetType) {
        currentBoxScore++;
        if (currentBoxScore >= 3) {
            clearInterval(boxTimer);
            finishWeekendWorkGame(true);
        } else {
            nextBoxTarget();
        }
    } else {
        clearInterval(boxTimer);
        finishWeekendWorkGame(false);
    }
}
function finishWeekendWorkGame(isSuccess) {
    document.getElementById('modal-weekend-work-game').style.display = 'none';
    const gpaDrop = 0.08;
    state.gpa = Math.max(0.0, state.gpa - gpaDrop);
    floatStat('card-gpa', `-${gpaDrop.toFixed(2)}`, false);

    if (state.isWeekend) {
        const earned = isSuccess ? 220000 : 120000;
        state.money += earned;
        state.mental = Math.max(0, state.mental - (isSuccess ? 20 : 25));
        showModal(
            isSuccess ? '📦 특근 성공!' : '📦 실수...',
            `주말 특근 정산 완료! (+${earned.toLocaleString()}원 / 학점 -${gpaDrop.toFixed(2)})`
        );
        nextPhase();
    } else {
        const earned = isSuccess ? 160000 : 90000;
        state.ap--;
        state.money += earned;
        showModal(
            isSuccess ? '📦 알바 성공!' : '📦 아쉬움...',
            `평일 알바 정산 완료! (+${earned.toLocaleString()}원 / 학점 -${gpaDrop.toFixed(2)})`
        );
        checkAPAndTurn();
    }
}

/* 6. 카페 알바 반응속도 테스트 */
let cafeScore = 0;
const cafeTargetScore = 4;
let cafeActivePad = -1;
let cafeTimer = null;
let cafeTimeLeft = 4.0;

function openCafeGame() {
    document.getElementById('modal-cafe-game').style.display = 'flex';
    cafeScore = 0;
    cafeTimeLeft = 4.0;
    document.getElementById('cafe-score').innerText = `${cafeScore} / ${cafeTargetScore}`;
    document.getElementById('cafe-timer').innerText = '4.0';
    lightNextCafePad();

    clearInterval(cafeTimer);
    cafeTimer = setInterval(() => {
        cafeTimeLeft -= 0.1;
        document.getElementById('cafe-timer').innerText = Math.max(0, cafeTimeLeft).toFixed(1);
        if (cafeTimeLeft <= 0) {
            clearInterval(cafeTimer);
            finishCafeGame(false);
        }
    }, 100);
}

function lightNextCafePad() {
    for (let i = 0; i < 4; i++) {
        const btn = document.getElementById(`cafe-pad-${i}`);
        if (btn) btn.classList.remove('active-lit');
    }
    let nextIdx = Math.floor(Math.random() * 4);
    if (nextIdx === cafeActivePad) {
        nextIdx = (nextIdx + 1) % 4;
    }
    cafeActivePad = nextIdx;
    const activeBtn = document.getElementById(`cafe-pad-${cafeActivePad}`);
    if (activeBtn) activeBtn.classList.add('active-lit');
}

function clickCafePad(padIdx) {
    if (padIdx === cafeActivePad) {
        playCuteSound('pop');
        cafeScore++;
        document.getElementById('cafe-score').innerText = `${cafeScore} / ${cafeTargetScore}`;
        if (cafeScore >= cafeTargetScore) {
            clearInterval(cafeTimer);
            finishCafeGame(true);
        } else {
            lightNextCafePad();
        }
    } else {
        playCuteSound('pop');
        cafeTimeLeft = Math.max(0, cafeTimeLeft - 0.4);
        document.getElementById('cafe-timer').innerText = cafeTimeLeft.toFixed(1);
        if (cafeTimeLeft <= 0) {
            clearInterval(cafeTimer);
            finishCafeGame(false);
        }
    }
}

function finishCafeGame(isSuccess) {
    for (let i = 0; i < 4; i++) {
        const btn = document.getElementById(`cafe-pad-${i}`);
        if (btn) btn.classList.remove('active-lit');
    }
    document.getElementById('modal-cafe-game').style.display = 'none';
    state.ap--;

    const gpaDrop = 0.06;
    const earned = (isSuccess ? 140000 : 70000) + (state.trait === 'work' ? 40000 : 0);
    state.money += earned;
    state.gpa = Math.max(0.0, state.gpa - gpaDrop);
    floatStat('card-gpa', `-${gpaDrop.toFixed(2)}`, false);

    playCuteSound(isSuccess ? 'fanfare' : 'pop');
    showModal(
        isSuccess ? '☕ 주문 빛의 속도로 처리!' : '⏰ 주문 밀림...',
        `카페 알바 정산 완료! (+${earned.toLocaleString()}원 / 학점 -${gpaDrop.toFixed(2)})`
    );
    checkAPAndTurn();
}

/* 7. 동기 술자리 (타이밍 바) */
let dPos = 0, dDir = 3.2, dAnim = null, dActive = false;
function weekendDrink() {
    playCuteSound('pop');
    document.getElementById('modal-drink-game').style.display = 'flex';
    dPos = 0;
    dDir = 3.2;
    dActive = true;
    cancelAnimationFrame(dAnim);
    loopDrink();
}
function loopDrink() {
    if (!dActive) return;
    dPos += dDir;
    if (dPos >= 92) { dPos = 92; dDir = -Math.abs(dDir); }
    else if (dPos <= 0) { dPos = 0; dDir = Math.abs(dDir); }
    const bar = document.getElementById('drink-bar');
    if (bar) bar.style.left = dPos + '%';
    dAnim = requestAnimationFrame(loopDrink);
}
function stopDrinkGame() {
    if (!dActive) return;
    dActive = false;
    cancelAnimationFrame(dAnim);
    document.getElementById('modal-drink-game').style.display = 'none';
    const isHit = (dPos >= 40 && dPos <= 66);
    if (isHit) {
        const gpaDrop = 0.06;
        state.money = Math.max(0, state.money - 30000);
        state.mental = Math.min(100, state.mental + 40);
        state.gpa = Math.max(0.0, state.gpa - gpaDrop);
        floatStat('card-gpa', `-${gpaDrop.toFixed(2)}`, false);
        playCuteSound('fanfare');
        showSnsModal(
            '📸 SNS 스토리',
            '텐션 딱 맞게 즐긴 밤~ 🍻',
            `지출 -30,000원 / 멘탈 +40% / 학점 -${gpaDrop.toFixed(2)}`
        );
    } else {
        const gpaDrop = 0.10;
        state.money = Math.max(0, state.money - 40000);
        state.mental = Math.min(100, state.mental + 10);
        state.gpa = Math.max(0.0, state.gpa - gpaDrop);
        floatStat('card-gpa', `-${gpaDrop.toFixed(2)}`, false);
        playCuteSound('pop');
        showModal(
            '🤢 텐션 엇나감 & 숙취...',
            `무리해서 마셨습니다. 지출 -40,000원 / 멘탈 +10% / 학점 -${gpaDrop.toFixed(2)}`
        );
    }
    nextPhase();
}

function weekendRest() {
    playCuteSound('pop');
    state.mental = Math.min(100, state.mental + 25);
    showModal('🌿 힐링 완료', '넷플릭스를 정주행하며 멘탈을 회복했습니다. (+25%)');
    nextPhase();
}

function actionRest() {
    if (state.ap <= 0) {
        nextPhase();
        return;
    }
    playCuteSound('pop');
    const mBonus = state.trait === 'mental' ? 10 : 0;
    state.mental = Math.min(100, state.mental + 20 + mBonus);
    state.ap--;
    addLog(`☕ 휴식 완료 (멘탈 +${20 + mBonus}%)`);
    checkAPAndTurn();
}

function openShop() {
    playCuteSound('pop');
    if (state.money >= 150000) {
        state.money -= 150000;
        state.mental = Math.min(100, state.mental + 15);
        floatStat('card-money', '-150,000원', false);
        floatStat('card-mental', '+15%', true);
        showModal('🛍️ 에너지 드링크', '멘탈이 15% 회복되었습니다! (-150,000원)');
    } else {
        showModal('🚫 잔고 부족', '에너지 드링크(150,000원)를 살 돈이 부족합니다!');
    }
    updateUI();
}

function nextPhase() {
    playCuteSound('pop');
    if (!state.isWeekend) {
        state.isWeekend = true;
        state.ap = 1;
        addLog(`=== [ ${state.week}주차 주말 ] ===`);
        updateUI();
    } else {
        if (state.week >= 15) {
            triggerEnding();
            return;
        }
        state.week++;
        state.isWeekend = false;
        state.ap = 2;
        addLog(`=== [ ${state.week}주차 평일 ] ===`);
        updateUI();
    }
}

/* 15주차 종료 시 엔딩 분기 판정 */
function triggerEnding() {
    playCuteSound('fanfare');

    const traitLabel =
        state.trait === 'study' ? '벼락치기형' :
        state.trait === 'work' ? '알바왕형' :
        state.trait === 'mental' ? '멘탈갑형' : '균형형';

    const gpaStr = state.gpa.toFixed(2);
    const moneyStr = `${state.money.toLocaleString()}원`;
    const mentalStr = `${state.mental}%`;

    let ending = {
        badge: 'NORMAL ENDING',
        title: '🎓 무사히 학기 완주!',
        desc: `${traitLabel}으로 15주차를 치르며 학점 ${gpaStr}, 잔고 ${moneyStr}, 멘탈 ${mentalStr}을 기록했습니다. 큰 위기 없이 일상을 이어온 끝에, 무난하게 학기를 마무리한 노멀 엔딩이 되었습니다.`,
        img: 'images/ending_normal.png'
    };

    if (state.mental <= 30) {
        ending = {
            badge: 'BAD ENDING #2',
            title: '💥 멘탈 과부하: 번아웃 엔딩',
            desc: `최종 멘탈이 ${mentalStr}까지 떨어지며 15주차를 넘겼습니다. ${traitLabel} 플레이 속에서 쌓인 피로와 압박이 한계에 이르러, 결국 재충전이 절실한 번아웃 엔딩이 되었습니다.`,
            img: 'images/ending_mental.png'
        };
    } else if (state.money < 100000) {
        ending = {
            badge: 'BAD ENDING #1',
            title: '💸 잔고 바닥: 벼랑 끝 가계부 엔딩',
            desc: `15주차 종료 시점 통장 잔고가 ${moneyStr}에 머물렀습니다. 지출과 수입의 균형이 흔들린 채 학기를 이어간 결과, 당장의 생활비부터 고민해야 하는 엔딩이 되었습니다.`,
            img: 'images/ending_broke.png'
        };
    } else if (state.gpa >= 4.0 && state.mental >= 60) {
        ending = {
            badge: 'TRUE HAPPY ENDING',
            title: '🌟 성적과 멘탈 모두 사수! 트루 해피엔딩',
            desc: `학점 ${gpaStr}와 멘탈 ${mentalStr}, 잔고 ${moneyStr}를 지켜내며 15주차를 마쳤습니다. ${traitLabel}의 강점을 살려 학업과 컨디션의 균형을 이뤄낸 최고의 해피엔딩이 되었습니다.`,
            img: 'images/ending_happy.png'
        };
    }

    const imgEl = document.getElementById('ending-image');
    imgEl.style.display = 'block';
    imgEl.src = ending.img;

    document.getElementById('ending-badge').innerText = ending.badge;
    document.getElementById('ending-title').innerText = ending.title;
    document.getElementById('ending-desc').innerText = ending.desc;
    document.getElementById('ending-stats').innerText =
        `최종 학점 ${gpaStr} | 잔고 ${moneyStr} | 멘탈 ${mentalStr}`;

    document.getElementById('modal-ending').style.display = 'flex';
}

function restartGame() {
    playCuteSound('pop');
    document.getElementById('modal-ending').style.display = 'none';
    state = getInitialState();
    document.getElementById('story-log').innerHTML =
        '<div class="log-msg">> 새 학기가 시작되었습니다. 다시 도전해 보세요!</div>';
    updateUI();
    document.getElementById('modal-trait').style.display = 'flex';
}

function switchNavTab(btn, tab) {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}
function openStatsModal() {
    const traitName = state.trait === 'study' ? '벼락치기형' : state.trait === 'work' ? '알바왕형' : state.trait === 'mental' ? '멘탈갑형' : '미선택';
    document.getElementById('stats-detail-content').innerHTML =
        `<p>성향: ${traitName}</p><p>학점: ${state.gpa.toFixed(2)}</p><p>잔고: ${state.money.toLocaleString()}원</p><p>멘탈: ${state.mental}%</p>`;
    document.getElementById('modal-stats-detail').style.display = 'flex';
}
function closeStatsModal() {
    document.getElementById('modal-stats-detail').style.display = 'none';
}
function openInventoryModal() {
    document.getElementById('modal-inventory').style.display = 'flex';
}
function closeInventoryModal() {
    document.getElementById('modal-inventory').style.display = 'none';
}
function openCustomTab() {
    syncSettingsUI();
    document.getElementById('modal-settings').style.display = 'flex';
}
function closeSettingsModal() {
    playCuteSound('pop');
    document.getElementById('modal-settings').style.display = 'none';
}

applyBgmVolume(document.getElementById('bgm-audio'));
syncSettingsUI();
updateUI();
document.getElementById('modal-trait').style.display = 'flex';
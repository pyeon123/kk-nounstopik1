const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let started = false;
let animationFrameId = null;

const scoreElement = document.getElementById('score');
const comboElement = document.getElementById('combo');
const speedElement = document.getElementById('speed');
const questionCountElement = document.getElementById('questionCount');
const finalScoreElement = document.getElementById('finalScore');
const rewardMessageElement = document.getElementById('rewardMessage');
const couponSection = document.getElementById('couponSection');
const couponCodeDisplay = document.getElementById('couponCodeDisplay');
const copyButton = document.getElementById('copyButton');
const productLink = document.getElementById('productLink');

const startScreen = document.getElementById('start-screen');
const endScreen = document.getElementById('end-screen');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');

const leftButton = document.getElementById('leftButton');
const rightButton = document.getElementById('rightButton');
const downButton = document.getElementById('downButton');
let audioCtx = null;
function ensureAudio() {
    if (!audioCtx) {
        try { audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        catch(e) { audioCtx = null;
        }
    }
}
function beep(type = 'ok') {
    if (!audioCtx) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    const now = audioCtx.currentTime;

    let freq = 240;
    if (type === 'ok') {
        freq = 720;
    } else if (type === 'combo') {
        freq = 1200;
    } else if (type === 'bad') {
        freq = 120;
    }

    o.type = 'square';
    o.frequency.setValueAtTime(freq, now);
    g.gain.value = 0.0001;
    g.gain.exponentialRampToValueAtTime(0.2, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    o.connect(g).connect(audioCtx.destination);
    o.start(now);
    o.stop(now + 0.16);
}

// **새로 추가된 발음 함수**
function speakKorean(text, times = 1) {
    if ('speechSynthesis' in window) {
        for (let i = 0; i < times; i++) {
            setTimeout(() => {
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = 'ko-KR';
                window.speechSynthesis.speak(utterance);
            }, i * 500);
        }
    } else {
        console.log("SpeechSynthesis is not supported in this browser.");
    }
}

const WORDS_COLLECTION = [
    {ko:"가격 (ga-gyeok)", en:"price", name: "Price", conf:["family", "value"]},
    {ko:"가구 (ga-gu)", en:"furniture", name: "Furniture", conf:["bag", "autumn"]},
    {ko:"가방 (ga-bang)", en:"bag", name: "Bag", conf:["furniture", "autumn"]},
    {ko:"가을 (ga-eul)", en:"autumn", name: "Autumn", conf:["bag", "family"]},
    {ko:"가족 (ga-jok)", en:"family", name: "Family", conf:["price", "furniture"]},
    {ko:"값 (gap)", en:"value", name: "Value", conf:["price", "river"]},
    {ko:"강 (gang)", en:"river", name: "River", conf:["street", "value"]},
    {ko:"거리 (geo-ri)", en:"street", name: "Street", conf:["river", "worry"]},
    {ko:"걱정 (geok-jeong)", en:"worry", name: "Worry", conf:["street", "wedding"]},
    {ko:"결혼식 (gyeol-hon-sik)", en:"wedding", name: "Wedding", conf:["worry", "experience"]},
    {ko:"경주 (gyeong-ju)", en:"race", name: "Race", conf:["experience", "season"]},
    {ko:"경험 (gyeong-heom)", en:"experience", name: "Experience", conf:["race", "plan"]},
    {ko:"계절 (gye-jeol)", en:"season", name: "Season", conf:["experience", "worry"]},
    {ko:"계획 (gye-hoek)", en:"plan", name: "Plan", conf:["season", "worry"]},
    {ko:"고민 (go-min)", en:"trouble", name: "Trouble", conf:["plan", "cat"]},
    {ko:"고양이 (go-yang-i)", en:"cat", name: "Cat", conf:["trouble", "hometown"]},
    {ko:"고향 (go-hyang)", en:"hometown", name: "Hometown", conf:["cat", "place"]},
    {ko:"곳 (got)", en:"place", name: "Place", conf:["hometown", "performance"]},
    {ko:"공연 (gong-yeon)", en:"performance", name: "Performance", conf:["place", "park"]},
    {ko:"공원 (gong-won)", en:"park", name: "Park", conf:["performance", "notebook"]},
    {ko:"공책 (gong-chaek)", en:"notebook", name: "Notebook", conf:["park", "airport"]},
    {ko:"공항 (gong-hang)", en:"airport", name: "Airport", conf:["notebook", "fruit"]},
    {ko:"과일 (gwa-il)", en:"fruit", name: "Fruit", conf:["airport", "snack"]},
    {ko:"과자 (gwa-ja)", en:"snack", name: "Snack", conf:["fruit", "interest"]},
    {ko:"관심 (gwan-sim)", en:"interest", name: "Interest", conf:["snack", "accident"]},
    {ko:"교통사고 (gyo-tong-sa-go)", en:"traffic accident", name: "Traffic Accident", conf:["interest", "shoes"]},
    {ko:"구두 (gu-du)", en:"shoes", name: "Shoes", conf:["traffic accident", "purchase"]},
    {ko:"구입 (gu-ip)", en:"purchase", name: "Purchase", conf:["shoes", "drawing"]},
    {ko:"그림 (geu-rim)", en:"drawing", name: "Drawing", conf:["purchase", "theater"]},
    {ko:"극장 (geuk-jang)", en:"theater", name: "Theater", conf:["drawing", "vicinity"]},
    {ko:"근처 (geun-cheo)", en:"vicinity", name: "Vicinity", conf:["theater", "letter"]},
    {ko:"글자 (geul-ja)", en:"letter", name: "Letter", conf:["vicinity", "this year"]},
    {ko:"금년 (geum-nyeon)", en:"this year", name: "This Year", conf:["letter", "period"]},
    {ko:"기간 (gi-gan)", en:"period", name: "Period", conf:["this year", "feeling"]},
    {ko:"기분 (gi-bun)", en:"feeling", name: "Feeling", conf:["period", "kimchi"]},
    {ko:"김치 (gim-chi)", en:"kimchi", name: "Kimchi", conf:["feeling", "black color"]},
    {ko:"까만색 (kka-man-saek)", en:"black color", name: "Black Color", conf:["kimchi", "flower"]},
    {ko:"꽃 (kkot)", en:"flower", name: "Flower", conf:["black color", "flower shop"]},
    {ko:"꽃집 (kkot-jip)", en:"flower shop", name: "Flower Shop", conf:["flower", "country"]},
    {ko:"나라 (na-ra)", en:"country", name: "Country", conf:["flower shop", "tree"]},
    {ko:"나무 (na-mu)", en:"tree", name: "Tree", conf:["country", "day"]},
    {ko:"날 (nal)", en:"day", name: "Day", conf:["tree", "weather"]},
    {ko:"날씨 (nal-ssi)", en:"weather", name: "Weather", conf:["day", "namsan"]},
    {ko:"남산 (nam-san)", en:"Namsan", name: "Namsan", conf:["weather", "next year"]},
    {ko:"내년 (nae-nyeon)", en:"next year", name: "Next Year", conf:["namsan", "content"]},
    {ko:"내용 (nae-yong)", en:"content", name: "Content", conf:["next year", "tomorrow"]},
    {ko:"내일 (nae-il)", en:"tomorrow", name: "Tomorrow", conf:["content", "naengmyeon"]},
    {ko:"냉면 (naeng-myeon)", en:"naengmyeon", name: "Naengmyeon", conf:["tomorrow", "refrigerator"]},
    {ko:"냉장고 (naeng-jang-go)", en:"refrigerator", name: "Refrigerator", conf:["naengmyeon", "year"]},
    {ko:"년 (nyeon)", en:"year", name: "Year", conf:["refrigerator", "song"]},
    {ko:"노래 (no-rae)", en:"song", name: "Song", conf:["year", "older sister"]},
    {ko:"누나 (nu-na)", en:"older sister", name: "Older Sister", conf:["song", "tears"]},
    {ko:"눈물 (nun-mul)", en:"tears", name: "Tears", conf:["older sister", "feeling"]},
    {ko:"느낌 (neu-kkim)", en:"feeling", name: "Feeling", conf:["tears", "next"]},
    {ko:"다음 (da-eum)", en:"next", name: "Next", conf:["feeling", "river"]}
];
const TOTAL_QUESTIONS = 20;
const couponThresholds = {
    tenPercent: 1200,
    fifteenPercent: 1500
};
let questions = [];
let questionIndex = 0;

const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=rand(0,i); [a[i],a[j]]=[a[j],a[i]] } return a; }
function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

const pieceSize = { w: 120, h: 70 };
const state = {
    piece: null,
    slots: [],
    score: 0,
    combo: 0,
    speed: 1.0,
    over: false,
    mascot: { x: 0, y: 0, mood: 'idle', timer: 0, msg: '' },
    correctAnswerDisplay: null,
    correctAnswerTimer: 0
};
function layoutSlots(){
    const canvasWidth = canvas.width;
    const slotH = pieceSize.h + 20;
    const slotY = canvas.height - slotH - 20;

    const slotGap = 10;
    const totalGap = slotGap * 2;
    const slotW = (canvasWidth - 40 - totalGap) / 3;

    const newSlots = [];
    for(let i = 0; i < 3; i++){
        newSlots.push({
            x: 20 + i * (slotW + slotGap),
            y: slotY,
            w: slotW,
            h: slotH,
            label: ''
        });
    }
    return newSlots;
}

function spawn(){
    if (questionIndex >= TOTAL_QUESTIONS) {
        state.over = true;
        return;
    }
    const canvasWidth = canvas.width;
    const item = questions[questionIndex];

    const distract = shuffle([...item.conf]).slice(0, 2);
    const labels = shuffle([item.en, ...distract]);

    state.slots = layoutSlots();
    state.slots.forEach((slot, i) => {
        slot.label = labels[i];
    });
    state.piece = {
        x: canvasWidth / 2 - pieceSize.w / 2,
        y: 30,
        vx: 0,
        vy: 0.9 * state.speed,
        label: item.ko,
        answer: item.en,
        name: item.name
    };
    if (item.ko) {
        speakKorean(item.ko.split(' ')[0], 3);
    }
}
function overlappedSlot(px){
    for(const s of state.slots){
        if (px > s.x && px < s.x + s.w) return s;
    }
    return null;
}

let keys = {};
let holdDown = false;
window.addEventListener('keydown', e => {
    keys[e.key] = true;
    if (e.key === 'ArrowDown') { holdDown = true; e.preventDefault(); }
}, { passive: false });
window.addEventListener('keyup', e => {
    keys[e.key] = false;
    if (e.key === 'ArrowDown') { holdDown = false; }
});
leftButton.addEventListener('click', () => { keys['ArrowLeft'] = true; setTimeout(() => keys['ArrowLeft'] = false, 100); });
rightButton.addEventListener('click', () => { keys['ArrowRight'] = true; setTimeout(() => keys['ArrowRight'] = false, 100); });
downButton.addEventListener('mousedown', (e) => { e.preventDefault(); holdDown = true; });
downButton.addEventListener('mouseup', () => { holdDown = false; });
downButton.addEventListener('mouseleave', () => { holdDown = false; });

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!started || state.over) return;
    const touchX = e.touches[0].clientX;
    const rect = canvas.getBoundingClientRect();
    const canvasX = (touchX - rect.left) / rect.width * canvas.width;
    if (canvasX < canvas.width / 2) {
        keys['ArrowLeft'] = true;
    } else {
        keys['ArrowRight'] = true;
    }
}, { passive: false });
canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
}, { passive: false });
canvas.addEventListener('touchend', () => {
    if (!started || state.over) return;
    keys['ArrowLeft'] = false;
    keys['ArrowRight'] = false;
});
function handleStartGame(e) {
    e.preventDefault();
    console.log("Start button clicked or tapped, starting game.");
    startGame();
}

startButton.addEventListener('click', handleStartGame);
startButton.addEventListener('touchstart', handleStartGame, { passive: false });
restartButton.addEventListener('click', () => startGame());
window.addEventListener('resize', () => {
    if(started && !state.over) {
        state.slots = layoutSlots();
    }
});
function saveGameState() {
    const data = {
        score: state.score,
        couponCode: couponCodeDisplay.textContent,
        rewardMessage: rewardMessageElement.textContent
    };
    localStorage.setItem('koreanGame', JSON.stringify(data));
}

function loadGameState() {
    const savedData = localStorage.getItem('koreanGame');
    if (savedData) {
        const data = JSON.parse(savedData);
        state.score = data.score;
        finalScoreElement.textContent = data.score;
        rewardMessageElement.textContent = data.rewardMessage;
        couponCodeDisplay.textContent = data.couponCode;
        couponSection.style.display = 'block';
        startScreen.style.display = 'none';
        endScreen.style.display = 'flex';
        return true;
    }
    return false;
}

function startGame() {
    if (started) return;
    started = true;
    
    localStorage.removeItem('koreanGame');

    state.score = 0;
    state.combo = 0;
    state.speed = 1.0;
    state.over = false;
    questionIndex = 0;
    const shuffledCollection = shuffle([...WORDS_COLLECTION]);
    questions = shuffledCollection.slice(0, TOTAL_QUESTIONS);

    scoreElement.textContent = state.score;
    comboElement.textContent = state.combo;
    speedElement.textContent = state.speed.toFixed(1) + 'x';
    questionCountElement.textContent = `${questionIndex}/${TOTAL_QUESTIONS}`;
    startScreen.style.display = 'none';
    endScreen.style.display = 'none';

    ensureAudio();
    state.slots = layoutSlots();
    spawn();
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    loop();
}

function generateCouponCode(prefix) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return prefix + code;
}

function endGame() {
    started = false;
    finalScoreElement.textContent = state.score;
    couponSection.style.display = 'none';

    let rewardMessage = "Try to get a higher score to earn a coupon!";
    let couponCode = '';

    if (state.score >= couponThresholds.fifteenPercent) {
        rewardMessage = "🎉 Congratulations! You earned a 15% discount coupon!";
        couponCode = generateCouponCode("GAME-15-");
        couponCodeDisplay.textContent = couponCode;
        couponSection.style.display = 'block';
    } else if (state.score >= couponThresholds.tenPercent) {
        rewardMessage = "🌟 Great job! You earned a 10% discount coupon!";
        couponCode = generateCouponCode("GAME-10-");
        couponCodeDisplay.textContent = couponCode;
        couponSection.style.display = 'block';
    }
    rewardMessageElement.textContent = rewardMessage;
    endScreen.style.display = 'flex';

    saveGameState();
}

copyButton.addEventListener('click', () => {
    const codeToCopy = couponCodeDisplay.textContent;
    if (codeToCopy && codeToCopy !== '????') {
        const tempInput = document.createElement('textarea');
        tempInput.value = codeToCopy;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);

        const originalText = copyButton.innerHTML;
        copyButton.innerHTML = 'Copied! ✅';
        setTimeout(() => {
            copyButton.innerHTML = originalText;
        }, 2000);
    }
});
productLink.addEventListener('click', saveGameState);

let moveTick = 0;
let holdLeft = false, holdRight = false;
function handleInput(){
    if (!started || state.over) return;
    const p = state.piece;
    if (!p) return;
    const canvasWidth = canvas.width;
    const left = keys['ArrowLeft'];
    const right = keys['ArrowRight'];
    moveTick = (moveTick + 1) % 3;
    if (moveTick === 0){
        if (left) p.x -= 10;
        if (right) p.x += 10;
    }
    if (holdDown) p.y += 6;
    p.x = clamp(p.x, 20, canvasWidth - 20 - pieceSize.w);
}

let flashColor = null, flashTimer = 0;
function flash(color){ flashColor = color; flashTimer = 10; }

function update(){
    if (state.over) {
        endGame();
        return;
    }

    handleInput();
    const p = state.piece;
    if (!p) return;

    if (state.correctAnswerTimer > 0) {
        state.correctAnswerTimer--;
    } else {
        state.correctAnswerDisplay = null;
    }

    const canvasHeight = canvas.height;
    p.y += p.vy;
    const slotY = canvas.height - layoutSlots()[0].h - 20;
    if (p.y + pieceSize.h >= slotY){
        const slot = overlappedSlot(p.x + pieceSize.w / 2);
        questionIndex++;

        if (slot && slot.label === p.answer){
            state.combo++;
            state.score += 100 + (state.combo * 10);
            state.speed = Math.min(2.5, state.speed + 0.05);
            state.mascot.mood = 'ok';
            state.mascot.timer = 22;
            flash('#39d98a');
            if (state.combo % 5 === 0) {
                state.mascot.msg = "Awesome!";
                beep('combo');
            } else {
                state.mascot.msg = "Correct!";
                beep('ok');
            }
        } else {
            state.combo = 0;
            state.score = Math.max(0, state.score - 50);
            state.speed = Math.max(1.0, state.speed - 0.06);

            state.correctAnswerDisplay = `Correct Answer: ${p.answer}`;
            state.correctAnswerTimer = 90;
            state.mascot.mood = 'bad';
            state.mascot.timer = 22;
            state.mascot.msg = "Oops!";
            flash('#ff5c5c');
            beep('bad');
        }
        scoreElement.textContent = state.score;
        comboElement.textContent = state.combo;
        speedElement.textContent = state.speed.toFixed(1) + 'x';
        questionCountElement.textContent = `${questionIndex}/${TOTAL_QUESTIONS}`;

        state.piece = null;
        setTimeout(() => {
            spawn();
        }, 500);
    }
}

function drawMascot(){
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const mascotSize = 40;
    state.mascot.x = canvasWidth - mascotSize;
    state.mascot.y = mascotSize;
    const { x, y } = state.mascot;
    ctx.fillStyle = '#ffdb58';
    ctx.fillRect(x - mascotSize/2, y - mascotSize/2, mascotSize, mascotSize);
    ctx.fillStyle = '#000';
    if (state.mascot.mood === 'ok'){
        ctx.fillRect(x - 10, y - 5, 5, 3);
        ctx.fillRect(x + 5, y - 5, 5, 3);
        ctx.fillRect(x - 5, y + 10, 10, 3);
    } else if (state.mascot.mood === 'bad'){
        ctx.fillRect(x - 10, y - 5, 5, 3);
        ctx.fillRect(x + 5, y - 5, 5, 3);
        ctx.fillRect(x - 5, y + 10, 10, 3);
        ctx.beginPath();
        ctx.moveTo(x - 5, y + 10);
        ctx.lineTo(x + 5, y + 10 + 5);
        ctx.stroke();
        ctx.moveTo(x + 5, y + 10);
        ctx.lineTo(x - 5, y + 10 + 5);
        ctx.stroke();
    } else {
        ctx.fillRect(x - 10, y - 5, 5, 3);
        ctx.fillRect(x + 5, y - 5, 5, 3);
        ctx.fillRect(x - 5, y + 5, 10, 5);
    }
    if (state.mascot.timer > 0){
        drawSpeechBubble(state.mascot.msg, x - 40, y - 30);
        state.mascot.timer--;
        if (state.mascot.timer === 0) state.mascot.mood = 'idle';
    }
}

function drawSpeechBubble(text, x, y){
    ctx.fillStyle = '#fff';
    const textWidth = ctx.measureText(text).width;
    ctx.fillRect(x, y - 30, textWidth + 20, 30);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + textWidth / 2 + 10, y - 15);
}

function drawCorrectAnswerDisplay(){
    if (state.correctAnswerDisplay) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.correctAnswerDisplay, canvas.width / 2, canvas.height / 2);
    }
}

function drawBG(){
    ctx.fillStyle = '#333';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// 텍스트를 주어진 너비에 맞춰 줄바꿈하여 그리는 함수
function wrapText(context, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let lines = [];

    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = context.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
            lines.push(line);
            line = words[n] + ' ';
        } else {
            line = testLine;
        }
    }
    lines.push(line);

    // 텍스트 블록 전체를 수직으로 중앙에 정렬
    const totalTextHeight = lines.length * lineHeight;
    let startY = y - (totalTextHeight / 2) + (lineHeight / 2);

    for(let i = 0; i < lines.length; i++) {
        context.fillText(lines[i], x, startY + (i * lineHeight));
    }
}

function drawSlots(){
    state.slots.forEach(slot => {
        ctx.fillStyle = '#777';
        ctx.fillRect(slot.x, slot.y, slot.w, slot.h);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 18px sans-serif'; // 글자 크기 감소
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // 줄바꿈 함수 호출
        wrapText(ctx, slot.label, slot.x + slot.w / 2, slot.y + slot.h / 2, slot.w - 10, 22);
    });
}
function drawPiece(){
    const p = state.piece;
    if (!p) return;
    ctx.fillStyle = '#00aaff';
    ctx.fillRect(p.x, p.y, pieceSize.w, pieceSize.h);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const parts = p.label.split(' ');
    const koText = parts[0];
    // Remove parentheses from the romanized text
    const romText = parts.slice(1).join(' ').replace(/[()]/g, '');

    // 한글 텍스트 그리기 (글자 크기 감소)
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(koText, p.x + pieceSize.w / 2, p.y + (pieceSize.h / 2) - 10);

    // 로마자 텍스트 그리기 (글자 크기 감소)
    ctx.font = '18px sans-serif';
    ctx.fillText(romText, p.x + pieceSize.w / 2, p.y + (pieceSize.h / 2) + 15);
}
function drawFlash(){
    if (flashTimer > 0){
        ctx.fillStyle = flashColor + '55';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        flashTimer--;
    }
}

function draw(){
    drawBG();
    if (!state.over) {
        drawSlots();
        drawPiece();
        drawMascot();
        drawCorrectAnswerDisplay();
    } else {
        ctx.fillStyle = '#555';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    drawFlash();
}

function loop(){
    try {
        update();
        draw();
    } catch(e) {
        console.error("An error occurred during the game loop:", e);
        started = false;
        return;
    }
    if (started) animationFrameId = requestAnimationFrame(loop);
}

function init() {
    if (!loadGameState()) {
        draw();
    }
}
init();
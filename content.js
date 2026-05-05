const elementId = "starfield-" + crypto.randomUUID()

let red = 255, green = 255, blue = 255;
let zIndex = '1000';

const STAR_COUNT = 150;
const BASE_SPEED = 0.2;

if (document.getElementById(elementId) == null) {
    var canvas = document.createElement('canvas')
    canvas.id = elementId
    canvas.style.cssText = `position: fixed;
                            inset: 0;
                            width: 100vw;
                            height: 100vh;
                            z-index: ${zIndex};
                            pointer-events: none;`
    document.body.append(canvas)
}

const starCanvas = document.getElementById(elementId);
const starCtx = starCanvas.getContext('2d');
let starWidth, starHeight;
let stars = [];
let targetVx = 0, targetVy = 0;
let glowMultiplier = 1;
let running = false;

function hexToRgb(hex) {
    return {
        r: parseInt(hex.slice(1, 3), 16),
        g: parseInt(hex.slice(3, 5), 16),
        b: parseInt(hex.slice(5, 7), 16),
    };
}

function applySettings({ starfieldColor, starfieldZIndex }) {
    if (starfieldColor) {
        const { r, g, b } = hexToRgb(starfieldColor);
        red = r; green = g; blue = b;
    }
    if (starfieldZIndex != null) {
        zIndex = String(starfieldZIndex);
        starCanvas.style.zIndex = zIndex;
    }
}

function initStars() {
    starWidth  = starCanvas.width  = window.innerWidth;
    starHeight = starCanvas.height = window.innerHeight;
    stars = Array.from({ length: STAR_COUNT }, () => ({
        x:     Math.random() * starWidth,
        y:     Math.random() * starHeight,
        z:     Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.8 + 0.2,
    }));
}

function animateStars() {
    if (!running) return;
    starCtx.clearRect(0, 0, starWidth, starHeight);
    glowMultiplier += (1 - glowMultiplier) * 0.1;

    for (const star of stars) {
        star.x = (star.x + targetVx * star.z + starWidth)  % starWidth;
        star.y = (star.y + targetVy * star.z + starHeight) % starHeight;

        const r = star.z * (glowMultiplier > 1 ? glowMultiplier * 0.6 : 1);
        starCtx.beginPath();
        starCtx.arc(star.x, star.y, r, 0, Math.PI * 2);
        starCtx.fillStyle = `rgba(${red},${green},${blue},${star.alpha})`;
        starCtx.fill();

        if (glowMultiplier > 1.1) {
            starCtx.beginPath();
            starCtx.arc(star.x, star.y, star.z * glowMultiplier * 1.5, 0, Math.PI * 2);
            starCtx.fillStyle = `rgba(147,197,253,${(star.alpha * 0.4) / glowMultiplier})`;
            starCtx.fill();
        }
    }
    requestAnimationFrame(animateStars);
}

const mousemoveListener = (e) => {
    const dx = e.clientX - starWidth / 2;
    const dy = e.clientY - starHeight / 2;
    const dist = Math.hypot(dx, dy);
    if (dist > 1) {
        targetVx = (dx / dist) * BASE_SPEED;
        targetVy = (dy / dist) * BASE_SPEED;
    } else {
        targetVx = targetVy = BASE_SPEED * 0.1;
    }
}

const mousedownListener = () => { glowMultiplier = 4; }

const start = () => {
    if (running) return;
    running = true;
    window.addEventListener('resize', initStars);
    window.addEventListener('mousemove', mousemoveListener);
    window.addEventListener('mousedown', mousedownListener);
    initStars();
    animateStars();
}

const stop = () => {
    running = false;
    starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
    window.removeEventListener('resize', initStars);
    window.removeEventListener('mousemove', mousemoveListener);
    window.removeEventListener('mousedown', mousedownListener);
}

chrome.runtime.onMessage.addListener((message) => {
    switch (message.type) {
        case "START":        start();               break;
        case "STOP":         stop();                break;
        case "SET_SETTINGS": applySettings(message); break;
    }
});

chrome.storage.local.get(['starfieldEnabled', 'starfieldColor', 'starfieldZIndex']).then((storage) => {
    applySettings(storage);
    if (storage.starfieldEnabled) start();
});

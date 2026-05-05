const DEFAULTS = {
    starfieldColor:  '#ffffff',
    starfieldZIndex: '1000',
};

function handleError(error) {
    console.log(`Error: ${error}`);
}

function hexToRgb(hex) {
    return {
        r: parseInt(hex.slice(1, 3), 16),
        g: parseInt(hex.slice(3, 5), 16),
        b: parseInt(hex.slice(5, 7), 16),
    };
}

function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

function updateColorUI(r, g, b) {
    document.getElementById('red').value   = r;
    document.getElementById('green').value = g;
    document.getElementById('blue').value  = b;
    document.getElementById('red-val').textContent   = r;
    document.getElementById('green-val').textContent = g;
    document.getElementById('blue-val').textContent  = b;

    const hex = rgbToHex(r, g, b);
    document.getElementById('color-preview').style.background = hex;

    // gradient tracks: each channel blends from 0 to 255 at current other values
    // document.getElementById('red').style.background =
    //     `linear-gradient(to right, rgb(0,${g},${b}), rgb(255,${g},${b}))`;
    // document.getElementById('green').style.background =
    //     `linear-gradient(to right, rgb(${r},0,${b}), rgb(${r},255,${b}))`;
    // document.getElementById('blue').style.background =
    //     `linear-gradient(to right, rgb(${r},${g},0), rgb(${r},${g},255))`;
}

(async function runOnPopupOpened() {
    const storage = await chrome.storage.local.get(['starfieldEnabled', 'starfieldColor', 'starfieldZIndex']);

    document.getElementById('toggle').checked = !!storage.starfieldEnabled;
    document.getElementById('zindex').value   = storage.starfieldZIndex ?? DEFAULTS.starfieldZIndex;

    const { r, g, b } = hexToRgb(storage.starfieldColor ?? DEFAULTS.starfieldColor);
    updateColorUI(r, g, b);

    document.getElementById('toggle').addEventListener('change', (e) => {
        chrome.runtime.sendMessage({ type: e.target.checked ? 'START' : 'STOP' }).catch(handleError);
    });

    ['red', 'green', 'blue'].forEach(channel => {
        document.getElementById(channel).addEventListener('input', () => {
            const rv = parseInt(document.getElementById('red').value);
            const gv = parseInt(document.getElementById('green').value);
            const bv = parseInt(document.getElementById('blue').value);
            updateColorUI(rv, gv, bv);
            chrome.runtime.sendMessage({
                type: 'SET_SETTINGS',
                starfieldColor: rgbToHex(rv, gv, bv),
            }).catch(handleError);
        });
    });

    document.getElementById('zindex').addEventListener('change', (e) => {
        chrome.runtime.sendMessage({ type: 'SET_SETTINGS', starfieldZIndex: e.target.value }).catch(handleError);
    });
})();

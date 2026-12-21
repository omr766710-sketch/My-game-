// प्रो-स्टूडियो Web Audio Engine (Cyber Beat Maker)
let audioCtx = null;
let isPlaying = false;
let currentStep = 0;
let timerId = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

// 1. डीप 808 किक (असली बेस और पंच के साथ)
function playKick(time) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const dist = audioCtx.createWaveShaper();

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    // तेज़ी से नीचे गिरती फ़्रीक्वेंसी = असली किक का 'धम'
    osc.frequency.setValueAtTime(160, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.08);
    osc.frequency.exponentialRampToValueAtTime(28, time + 0.4);

    gain.gain.setValueAtTime(1.0, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.45);

    osc.start(time);
    osc.stop(time + 0.45);
}

// 2. क्रिस्प स्नेयर (व्हाइट नॉइज़ + बॉडी टोन)
function playSnare(time) {
    // नॉइज़ बफ़र (चटकीली आवाज़ के लिए)
    const bufferSize = audioCtx.sampleRate * 0.2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = audioCtx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.setValueAtTime(1000, time);

    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.8, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.18);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);

    // स्नेयर का हल्का पंच (बॉडी)
    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, time);
    osc.frequency.exponentialRampToValueAtTime(100, time + 0.1);

    const oscGain = audioCtx.createGain();
    oscGain.gain.setValueAtTime(0.4, time);
    oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);

    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);

    noise.start(time);
    osc.start(time);
    osc.stop(time + 0.2);
}

// 3. शार्प हाई-हैट (मेटैलिक क्लिप्स)
function playHiHat(time) {
    const bufferSize = audioCtx.sampleRate * 0.06;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7500, time);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.35, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    noise.start(time);
}

// 4. साइबर सिंथ / क्लैप जैसा मेलोडिक टोन
function playSynth(time) {
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = 'sawtooth';
    osc2.type = 'square';

    // कूल साइबरपंक कॉर्ड फ़्रीक्वेंसी
    const notes = [261.63, 311.13, 349.23, 392.00];
    const freq = notes[currentStep % notes.length];
    
    osc.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 0.5, time); // एक ऑक्टेव नीचे बेस

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, time);
    filter.frequency.exponentialRampToValueAtTime(300, time + 0.25);

    gain.gain.setValueAtTime(0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(time);
    osc2.start(time);
    osc.stop(time + 0.3);
    osc2.stop(time + 0.3);
}

// बीट प्लेयर को ट्रिगर करने वाला फ़ंक्शन (इसे अपने ग्रिड से कनेक्ट रखें)
window.playSoundByRow = function(rowIndex) {
    initAudio();
    const now = audioCtx.currentTime;
    if (rowIndex === 0) playKick(now);
    else if (rowIndex === 1) playSnare(now);
    else if (rowIndex === 2) playHiHat(now);
    else playSynth(now);
};
// --- Background Music Fix (Auto-unlock on first touch) ---
let isBgmOn = false;

function getBgAudio() {
    return document.getElementById('bgMusic');
}

window.toggleMusic = function() {
    const audio = getBgAudio();
    const btn = document.getElementById('musicBtn');
    if (!audio) {
        alert("index.html में bgMusic वाला audio टैग नहीं मिला!");
        return;
    }

    if (!isBgmOn) {
        audio.volume = 0.4;
        audio.play().then(() => {
            isBgmOn = true;
            if (btn) btn.innerText = "🔊 म्यूज़िक: चालू";
        }).catch(err => {
            alert("म्यूज़िक नहीं बज पाया! कारण: " + err.message);
        });
    } else {
        audio.pause();
        isBgmOn = false;
        if (btn) btn.innerText = "🔇 म्यूज़िक: बंद";
    }
};

// पहली बार स्क्रीन पर कहीं भी टच करते ही म्यूज़िक चालू करने का लिसनर
function unlockAudioOnFirstTouch() {
    const audio = getBgAudio();
    if (audio && !isBgmOn) {
        audio.volume = 0.4;
        audio.play().then(() => {
            isBgmOn = true;
            const btn = document.getElementById('musicBtn');
            if (btn) btn.innerText = "🔊 म्यूज़िक: चालू";
            // एक बार चलने के बाद लिसनर हटा दें
            document.removeEventListener('touchstart', unlockAudioOnFirstTouch);
            document.removeEventListener('click', unlockAudioOnFirstTouch);
        }).catch(e => console.log("Waiting for user gesture:", e));
    }
}

document.addEventListener('touchstart', unlockAudioOnFirstTouch, { passive: true });
document.addEventListener('click', unlockAudioOnFirstTouch);

        

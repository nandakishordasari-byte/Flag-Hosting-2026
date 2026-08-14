/**
 * Independence Day Web App - Main Logic Controller
 * Manages ceremony workflow, audio state, configuration, and interactive elements.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Confetti Engine
    const confetti = new TricolorConfetti('confetti-canvas');
    
    // Elements
    const flag = document.getElementById('indian-flag');
    const flagArena = document.getElementById('ceremony-arena');
    const startCeremonyBtn = document.getElementById('start-ceremony-btn');
    const countdownOverlay = document.getElementById('countdown-overlay');
    const countdownNum = document.getElementById('countdown-number');
    const vandeMataramMsg = document.getElementById('vande-mataram-msg');
    
    const anthemSection = document.getElementById('anthem-section');
    const playAnthemBtn = document.getElementById('play-anthem-btn');
    const pauseAnthemBtn = document.getElementById('pause-anthem-btn');
    const anthemAudio = document.getElementById('anthem-audio');
    const equalizerBars = document.querySelectorAll('.eq-bar');
    
    const jaiHindBtn = document.getElementById('jai-hind-btn');
    const visitorCountVal = document.getElementById('visitor-count-val');
    
    // Configuration Panel Elements
    const configPanel = document.getElementById('config-panel');
    const toggleConfigBtn = document.getElementById('toggle-config-btn');
    const closeConfigBtn = document.getElementById('close-config-btn');
    const configForm = document.getElementById('config-form');

    // Dynamic Text Elements
    const txtEventTitle = document.querySelectorAll('.dynamic-event-title');
    const txtEventDate = document.querySelectorAll('.dynamic-event-date');
    const txtEventTime = document.querySelectorAll('.dynamic-event-time');
    const txtEventVenue = document.querySelectorAll('.dynamic-event-venue');
    const txtChiefGuest = document.querySelectorAll('.dynamic-chief-guest');
    const txtOrganizedBy = document.querySelectorAll('.dynamic-organized-by');
    
    // Load Event Configurations
    const defaultConfigs = {
        title: "Independence Day Flag Hosting Ceremony",
        date: "15 August 2026",
        time: "8:00 AM",
        venue: "Main Campus / Organization Premises",
        chiefGuest: "Dr. R. Chidambaram (Distinguished Scientist)",
        organizedBy: "Apex Technical Institute & Students Council"
    };

    let appConfig = JSON.parse(localStorage.getItem('indDayConfig')) || defaultConfigs;

    // Apply values to Form inputs
    function populateForm() {
        document.getElementById('cfg-title').value = appConfig.title;
        document.getElementById('cfg-date').value = appConfig.date;
        document.getElementById('cfg-time').value = appConfig.time;
        document.getElementById('cfg-venue').value = appConfig.venue;
        document.getElementById('cfg-guest').value = appConfig.chiefGuest;
        document.getElementById('cfg-org').value = appConfig.organizedBy;
    }

    // Apply values to UI
    function applyConfigs() {
        txtEventTitle.forEach(el => el.textContent = appConfig.title);
        txtEventDate.forEach(el => el.textContent = appConfig.date);
        txtEventTime.forEach(el => el.textContent = appConfig.time);
        txtEventVenue.forEach(el => el.textContent = appConfig.venue);
        txtChiefGuest.forEach(el => el.textContent = appConfig.chiefGuest);
        txtOrganizedBy.forEach(el => el.textContent = appConfig.organizedBy);
    }

    // Save configurations
    configForm.addEventListener('submit', (e) => {
        e.preventDefault();
        appConfig = {
            title: document.getElementById('cfg-title').value,
            date: document.getElementById('cfg-date').value,
            time: document.getElementById('cfg-time').value,
            venue: document.getElementById('cfg-venue').value,
            chiefGuest: document.getElementById('cfg-guest').value,
            organizedBy: document.getElementById('cfg-org').value
        };
        localStorage.setItem('indDayConfig', JSON.stringify(appConfig));
        applyConfigs();
        closeConfigDrawer();
        
        // Show success alert bubble
        showFloatingBubble("Configurations Saved! 🇮🇳", window.innerWidth / 2, window.innerHeight / 2);
    });

    // Toggle Config Panel Drawer
    function openConfigDrawer() {
        configPanel.classList.add('open');
    }
    
    function closeConfigDrawer() {
        configPanel.classList.remove('open');
    }

    toggleConfigBtn.addEventListener('click', openConfigDrawer);
    closeConfigBtn.addEventListener('click', closeConfigDrawer);
    
    // Close panel clicking outside
    document.addEventListener('click', (e) => {
        if (configPanel.classList.contains('open') && 
            !configPanel.contains(e.target) && 
            !toggleConfigBtn.contains(e.target)) {
            closeConfigDrawer();
        }
    });

    // Initialize visitor count
    let visitorCount = parseInt(localStorage.getItem('indDayVisitorCount')) || 1947;
    visitorCount++;
    localStorage.setItem('indDayVisitorCount', visitorCount.toString());
    visitorCountVal.textContent = visitorCount.toLocaleString();

    // Setup initial configurations
    populateForm();
    applyConfigs();

    // Flag Ceremony States
    let ceremonyStarted = false;

    startCeremonyBtn.addEventListener('click', () => {
        if (ceremonyStarted) {
            flagArena.scrollIntoView({ behavior: 'smooth' });
            return;
        }
        
        // Scroll to Ceremony Arena
        flagArena.scrollIntoView({ behavior: 'smooth' });
        
        // Disable trigger button temporarily
        startCeremonyBtn.disabled = true;
        
        // Delay countdown slightly for smooth scroll completion
        setTimeout(() => {
            runCountdown();
        }, 800);
    });

    function runCountdown() {
        countdownOverlay.classList.remove('hidden');
        let count = 3;
        countdownNum.textContent = count;
        
        // Simple tick audio synth using Web Audio API
        playBeep(440, 0.1);

        const timer = setInterval(() => {
            count--;
            if (count > 0) {
                countdownNum.textContent = count;
                playBeep(440, 0.1);
            } else {
                clearInterval(timer);
                countdownNum.textContent = "JAI HIND!";
                playBeep(880, 0.3);
                
                setTimeout(() => {
                    countdownOverlay.classList.add('hidden');
                    startFlagHoisting();
                }, 1000);
            }
        }, 1000);
    }

    function startFlagHoisting() {
        ceremonyStarted = true;
        flag.classList.add('hoisted');
        
        // Flag raising animation is 5 seconds
        setTimeout(() => {
            onFlagHoisted();
        }, 5000);
    }

    function onFlagHoisted() {
        // Trigger celebratory confetti explosions
        const rect = flag.getBoundingClientRect();
        const flagTopX = rect.left + rect.width / 2;
        const flagTopY = rect.top;
        
        // Multiple bursts
        confetti.burst(flagTopX, flagTopY, 150);
        
        setTimeout(() => {
            confetti.burst(window.innerWidth * 0.25, window.innerHeight * 0.4, 80);
            confetti.burst(window.innerWidth * 0.75, window.innerHeight * 0.4, 80);
        }, 400);

        // Start soft continuous rain
        confetti.startRain();

        // Show celebrations and message
        vandeMataramMsg.classList.remove('hidden');
        
        // Reveal Anthem card smoothly
        anthemSection.classList.remove('hidden');
        anthemSection.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Enable button back, update text
        startCeremonyBtn.disabled = false;
        startCeremonyBtn.innerHTML = '<span>Ceremony Completed 🇮🇳</span>';
    }

    // Audio Visualizer Equalizer Toggle
    function setEqualizerActive(active) {
        equalizerBars.forEach(bar => {
            if (active) {
                bar.style.animationPlayState = 'running';
            } else {
                bar.style.animationPlayState = 'paused';
            }
        });
    }

    // Initially pause equalizer bars
    setEqualizerActive(false);

    // Audio Control Logic
    playAnthemBtn.addEventListener('click', () => {
        anthemAudio.play()
            .then(() => {
                playAnthemBtn.classList.add('hidden');
                pauseAnthemBtn.classList.remove('hidden');
                setEqualizerActive(true);
            })
            .catch(err => {
                console.error("Audio playback error:", err);
                showFloatingBubble("Playback blocked! Please click play again.", window.innerWidth/2, window.innerHeight/2);
            });
    });

    pauseAnthemBtn.addEventListener('click', () => {
        anthemAudio.pause();
        pauseAnthemBtn.classList.add('hidden');
        playAnthemBtn.classList.remove('hidden');
        setEqualizerActive(false);
    });

    // Handle end of playback
    anthemAudio.addEventListener('ended', () => {
        pauseAnthemBtn.classList.add('hidden');
        playAnthemBtn.classList.remove('hidden');
        setEqualizerActive(false);
        // Stop the rain after anthem finishes
        confetti.stopRain();
    });

    // Jai Hind Button Interactivity
    jaiHindBtn.addEventListener('click', (e) => {
        const x = e.clientX;
        const y = e.clientY;
        
        // Radial confetti burst
        confetti.burst(x, y, 60);
        
        // Show floating Jai Hind texts
        showFloatingBubble("Jai Hind! 🇮🇳", x, y);
        
        // Temporary scale effect on button
        jaiHindBtn.classList.add('clicked');
        setTimeout(() => {
            jaiHindBtn.classList.remove('clicked');
        }, 2000);
    });

    // Interactive Floating Text Bubble
    function showFloatingBubble(text, x, y) {
        const bubble = document.createElement('div');
        bubble.className = 'floating-patriot-bubble';
        bubble.textContent = text;
        bubble.style.left = `${x}px`;
        bubble.style.top = `${y}px`;
        document.body.appendChild(bubble);

        // Remove element after animation completes (1.5 seconds)
        setTimeout(() => {
            bubble.remove();
        }, 1500);
    }

    // Audio Beep generator using Web Audio API for timer feedback
    function playBeep(freq, duration) {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            oscillator.type = 'sine';
            oscillator.frequency.value = freq;
            
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
            
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + duration);
        } catch (e) {
            // Silence if audio context is blocked
            console.log("AudioContext blocked or unsupported.");
        }
    }
});

// Core JavaScript Controller for the Birthday Celebration Website

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Init Classes ---
    const confetti = new ConfettiManager('confetti-canvas');
    const synth = new BirthdaySynth();

    // --- 2. Element Selectors ---
    const entranceScreen = document.getElementById('entrance-screen');
    const celebrationScreen = document.getElementById('celebration-screen');
    const envelopeBtn = document.getElementById('envelope-btn');
    const birthdayNameDisplay = document.getElementById('birthday-name-display');
    const dynamicTagline = document.getElementById('dynamic-tagline');
    
    // Tabs navigation
    const navTabs = document.querySelectorAll('.nav-tab');
    const tabPanels = document.querySelectorAll('.tab-panel');

    // Cake cutting elements
    const interactiveCake = document.getElementById('interactive-cake');
    const interactiveKnife = document.getElementById('interactive-knife');
    const sanviiBirthdayBanner = document.getElementById('sanvii-birthday-banner');

    // Letter elements
    const letterHeartsContainer = document.getElementById('letter-hearts-container');
    const letterDateDisplay = document.getElementById('letter-date-display');
    
    // Journey elements
    const timerYears = document.getElementById('timer-years');
    const timerMonths = document.getElementById('timer-months');
    const timerDays = document.getElementById('timer-days');
    const timerHours = document.getElementById('timer-hours');
    const timerMinutes = document.getElementById('timer-minutes');
    const timerSeconds = document.getElementById('timer-seconds');
    
    // Timeline elements
    const timelineNodesContainer = document.getElementById('timeline-nodes-container');
    
    // Voice player elements
    const vinylDisc = document.getElementById('vinyl-disc');
    const stylusArm = document.getElementById('stylus-arm');
    const voicePlayBtn = document.getElementById('voice-play-btn');
    const iconVoicePlay = document.getElementById('icon-voice-play');
    const iconVoicePause = document.getElementById('icon-voice-pause');
    const voiceCurrentTime = document.getElementById('voice-current-time');
    const voiceSlider = document.getElementById('voice-slider');
    const voiceDuration = document.getElementById('voice-duration');
    const voiceAudioElement = document.getElementById('voice-audio-element');
    const voiceWaveformCanvas = document.getElementById('voice-waveform-canvas');
    const transcriptLines = document.querySelectorAll('.transcript-line');
    const transcriptScroll = document.getElementById('transcript-scroll');

    // Control bar elements (if present)
    const quickConfettiBtn = document.getElementById('quick-confetti-btn');
    const musicToggleBtn = document.getElementById('music-toggle-btn');
    const iconPlay = document.getElementById('icon-play');
    const iconPause = document.getElementById('icon-pause');
    const visualizerBars = document.getElementById('visualizer-bars');
    const volumeSlider = document.getElementById('volume-slider');

    let birthdayPerson = "Yaminiii";

    // --- 4. Initialization & Envelope Transition ---
    envelopeBtn.addEventListener('click', () => {
        // Trigger envelope open sound / burst
        confetti.burst(window.innerWidth / 2, window.innerHeight / 2, 100);
        
        // Hide envelope flap & lift card preview
        envelopeBtn.classList.add('opened');
        
        // Setup Web Audio synth on this interaction
        synth.init();

        setTimeout(() => {
            entranceScreen.classList.remove('active');
            celebrationScreen.classList.add('active');
            
            // Start background effects
            generateBalloons();
            
            // Adjust canvas size
            confetti.resize();
        }, 2200); // 2.2 seconds to allow twine untying and card rising animations to finish
    });

    // --- 5. Background Balloons Generator ---
    function generateBalloons() {
        const balloonContainer = document.getElementById('balloon-container');
        if (!balloonContainer) return;

        const colors = [
            'rgba(96, 114, 92, 0.12)', // Sage Green
            'rgba(131, 151, 127, 0.12)', // Muted Sage
            'rgba(186, 173, 147, 0.12)', // Twine Sand
            'rgba(167, 151, 185, 0.12)'  // Lavender Blend
        ];

        for (let i = 0; i < 15; i++) {
            const balloon = document.createElement('div');
            balloon.className = 'bg-balloon';
            
            // Random attributes
            const left = Math.random() * 100;
            const sizeWidth = Math.random() * 30 + 35;
            const sizeHeight = sizeWidth * 1.3;
            const delay = Math.random() * 10;
            const duration = Math.random() * 10 + 15;
            const color = colors[Math.floor(Math.random() * colors.length)];

            balloon.style.left = `${left}%`;
            balloon.style.width = `${sizeWidth}px`;
            balloon.style.height = `${sizeHeight}px`;
            balloon.style.color = color;
            balloon.style.background = `radial-gradient(circle at 30% 30%, #fff 0%, currentColor 70%, rgba(0,0,0,0.4) 100%)`;
            balloon.style.animationDelay = `${delay}s`;
            balloon.style.animationDuration = `${duration}s`;

            balloonContainer.appendChild(balloon);
        }
    }

    // --- 6. Tab Router System ---
    navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.getAttribute('data-tab');

            // Remove active classes
            navTabs.forEach(t => t.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));

            // Add active classes
            tab.classList.add('active');
            document.getElementById(targetTab).classList.add('active');

            // Burst a light sparkle to celebrate the tab navigation!
            confetti.burst(window.innerWidth / 2, window.innerHeight / 3, 20);

            // Start/Stop floating hearts depending on target tab
            if (targetTab === 'letter-tab') {
                startFloatingHearts();

                // Delayed confetti blast for 3 seconds after 5 seconds on letter tab
                setTimeout(() => {
                    if (document.getElementById('letter-tab').classList.contains('active')) {
                        confetti.startShower();
                        setTimeout(() => {
                            confetti.stopShower();
                        }, 3000);
                    }
                }, 5000);
            } else {
                stopFloatingHearts();
            }
        });
    });

    // Helper function to switch tabs programmatically
    function switchTabTo(targetTab) {
        const tabButton = Array.from(navTabs).find(tab => tab.getAttribute('data-tab') === targetTab);
        if (tabButton) {
            tabButton.click();
        }
    }

    // --- 7. Interactive Cake Cutting Drag & Click System ---
    let isDraggingKnife = false;
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;
    let cakeCutTriggered = false;

    if (interactiveKnife) {
        // Drag events for mouse
        interactiveKnife.addEventListener('mousedown', dragStart);
        document.addEventListener('mousemove', dragMove);
        document.addEventListener('mouseup', dragEnd);

        // Drag events for mobile touch
        interactiveKnife.addEventListener('touchstart', dragStart, { passive: true });
        document.addEventListener('touchmove', dragMove, { passive: false });
        document.addEventListener('touchend', dragEnd);

        // Click fallback for accessibility / fail-proof cutting
        interactiveKnife.addEventListener('click', () => {
            if (!cakeCutTriggered) triggerCakeCut();
        });
    }

    if (interactiveCake) {
        interactiveCake.addEventListener('click', () => {
            if (!cakeCutTriggered) triggerCakeCut();
        });
    }

    function dragStart(e) {
        if (cakeCutTriggered) return;
        isDraggingKnife = true;
        
        const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
        const clientY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;
        
        startX = clientX - currentX;
        startY = clientY - currentY;
    }

    function dragMove(e) {
        if (!isDraggingKnife || cakeCutTriggered) return;
        
        if (e.type === 'touchmove') e.preventDefault();

        const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
        const clientY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;

        currentX = clientX - startX;
        currentY = clientY - startY;

        interactiveKnife.style.transform = `translate(${currentX}px, ${currentY}px)`;

        // Check if overlaps with center of cake
        checkCakeCutCollision();
    }

    function dragEnd() {
        isDraggingKnife = false;
    }

    function checkCakeCutCollision() {
        if (!interactiveCake || !interactiveKnife || cakeCutTriggered) return;

        const cakeRect = interactiveCake.getBoundingClientRect();
        const knifeRect = interactiveKnife.getBoundingClientRect();

        const knifeBladeX = knifeRect.left + (knifeRect.width * 0.7);
        const knifeBladeY = knifeRect.top + (knifeRect.height * 0.5);

        const cakeCenterX = cakeRect.left + (cakeRect.width / 2);
        const cakeCenterY = cakeRect.top + (cakeRect.height / 2);

        const distanceX = Math.abs(knifeBladeX - cakeCenterX);
        const distanceY = Math.abs(knifeBladeY - cakeCenterY);

        if (distanceX < 35 && distanceY < 80) {
            triggerCakeCut();
        }
    }

    function triggerCakeCut() {
        if (cakeCutTriggered) return;
        cakeCutTriggered = true;
        isDraggingKnife = false;

        // Perform downward slice animation on knife
        if (interactiveKnife) {
            interactiveKnife.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
            const cakeRect = interactiveCake.getBoundingClientRect();
            const parentRect = interactiveKnife.parentNode.getBoundingClientRect();
            
            const targetX = (cakeRect.left + cakeRect.width/2) - parentRect.left - 65;
            const targetY = (cakeRect.top + cakeRect.height/2) - parentRect.top;
            
            interactiveKnife.style.transform = `translate(${targetX}px, ${targetY}px) rotate(-15deg)`;
        }

        // Trigger cut split
        setTimeout(() => {
            if (interactiveCake) {
                interactiveCake.classList.add('cut');
            }
            
            // Sweet song (synthesizer Happy Birthday)
            synth.start();
            
            // Slide down message Happy Birthday Sanvii
            if (sanviiBirthdayBanner) {
                sanviiBirthdayBanner.classList.remove('hidden');
                setTimeout(() => {
                    sanviiBirthdayBanner.classList.add('reveal');
                }, 50);
            }
            
            // Confetti shower
            confetti.startShower();
            
            // Timeout to switch page
            setTimeout(() => {
                // Stop music in 5 seconds
                synth.stop();
                
                // Stop confetti
                confetti.stopShower();
                
                // Hide Sanvii banner
                if (sanviiBirthdayBanner) {
                    sanviiBirthdayBanner.classList.remove('reveal');
                    setTimeout(() => sanviiBirthdayBanner.classList.add('hidden'), 500);
                }
                
                // Automatically switch to the "⭐" (letter-tab) tab
                switchTabTo('letter-tab');
                
            }, 5000);
            
        }, 300);
    }

    // --- 8. Heartfelt Letter & Floating Hearts ---
    if (letterDateDisplay) {
        letterDateDisplay.textContent = "August 15, 2006";
    }

    let heartsInterval = null;
    
    function startFloatingHearts() {
        if (heartsInterval) return;
        heartsInterval = setInterval(() => {
            const letterPanel = document.getElementById('letter-tab');
            if (!letterPanel || !letterPanel.classList.contains('active')) {
                stopFloatingHearts();
                return;
            }
            createHeart();
        }, 600);
    }
    
    function stopFloatingHearts() {
        clearInterval(heartsInterval);
        heartsInterval = null;
    }
    
    function createHeart() {
        if (!letterHeartsContainer) return;
        
        const heart = document.createElement('div');
        heart.className = 'floating-heart';
        
        heart.innerHTML = `
            <svg viewBox="0 0 24 24" width="100%" height="100%">
                <path d="M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z"/>
            </svg>
        `;
        
        const size = Math.random() * 15 + 10;
        const left = Math.random() * 90 + 5;
        const delay = Math.random() * 2;
        const duration = Math.random() * 3 + 4;
        
        heart.style.width = `${size}px`;
        heart.style.height = `${size}px`;
        heart.style.left = `${left}%`;
        heart.style.animationDelay = `${delay}s`;
        heart.style.animationDuration = `${duration}s`;
        
        letterHeartsContainer.appendChild(heart);
        
        setTimeout(() => {
            heart.remove();
        }, (duration + delay) * 1000);
    }

    // --- 9. Our Journey Anniversary Timer ---
    const anniversaryDate = new Date('2006-08-15T00:00:00');
    
    function updateJourneyClock() {
        const now = new Date();
        const diff = now - anniversaryDate;
        
        if (diff < 0) return;
        
        // Exact calculation of Years, Months, Days
        let years = now.getFullYear() - anniversaryDate.getFullYear();
        let months = now.getMonth() - anniversaryDate.getMonth();
        let days = now.getDate() - anniversaryDate.getDate();
        
        if (months < 0 || (months === 0 && days < 0)) {
            years--;
            months += 12;
        }
        
        if (days < 0) {
            const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
            days += prevMonth.getDate();
            months--;
        }
        
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const seconds = now.getSeconds();
        
        if (timerYears) timerYears.textContent = String(years).padStart(2, '0');
        if (timerMonths) timerMonths.textContent = String(months).padStart(2, '0');
        if (timerDays) timerDays.textContent = String(days).padStart(2, '0');
        if (timerHours) timerHours.textContent = String(hours).padStart(2, '0');
        if (timerMinutes) timerMinutes.textContent = String(minutes).padStart(2, '0');
        if (timerSeconds) timerSeconds.textContent = String(seconds).padStart(2, '0');
    }
    
    // Start Clock loop
    updateJourneyClock();
    setInterval(updateJourneyClock, 1000);

    // --- 10. Voice Note Audio Deck System ---
    let voiceIsPlaying = false;
    let voiceDurationSeconds = 20; // 20 seconds track length fallback (0:20)
    let voiceCurrentTimeSeconds = 0;
    
    const canvasCtx = voiceWaveformCanvas ? voiceWaveformCanvas.getContext('2d') : null;
    
    if (voiceDuration) voiceDuration.textContent = '0:20';
    
    function drawWaveform() {
        if (!voiceWaveformCanvas || !canvasCtx) return;
        
        requestAnimationFrame(drawWaveform);
        
        const width = voiceWaveformCanvas.width = voiceWaveformCanvas.parentNode.clientWidth;
        const height = voiceWaveformCanvas.height = 50;
        
        canvasCtx.clearRect(0, 0, width, height);
        
        const barWidth = 4;
        const barGap = 2;
        const barCount = Math.floor(width / (barWidth + barGap));
        
        canvasCtx.fillStyle = '#83977f';
        
        const time = Date.now() * 0.004;
        
        for (let i = 0; i < barCount; i++) {
            let magnitude = Math.sin(i * 0.1 - time) * Math.cos(i * 0.05 + time) * 0.4 + 0.5;
            
            if (voiceIsPlaying) {
                magnitude *= (0.4 + Math.random() * 0.6);
            } else {
                magnitude *= 0.08;
            }
            
            const barHeight = magnitude * height * 0.8;
            const x = i * (barWidth + barGap);
            const y = (height - barHeight) / 2;
            
            canvasCtx.beginPath();
            canvasCtx.roundRect(x, y, barWidth, barHeight, 2);
            canvasCtx.fill();
        }
    }
    
    drawWaveform();
    
    if (voicePlayBtn) {
        voicePlayBtn.addEventListener('click', () => {
            if (voiceIsPlaying) {
                pauseVoice();
            } else {
                playVoice();
            }
        });
    }
    
    function playVoice() {
        voiceIsPlaying = true;
        if (iconVoicePlay) iconVoicePlay.classList.add('hidden');
        if (iconVoicePause) iconVoicePause.classList.remove('hidden');
        if (vinylDisc) vinylDisc.classList.add('spinning');
        
        synth.playTone(329.63, 0.2); // E4
        setTimeout(() => synth.playTone(392.00, 0.2), 150); // G4
        
        if (voiceAudioElement) {
            voiceAudioElement.play().catch(err => console.log('Audio playback error:', err));
        }
    }
    
    function pauseVoice() {
        voiceIsPlaying = false;
        if (iconVoicePlay) iconVoicePlay.classList.remove('hidden');
        if (iconVoicePause) iconVoicePause.classList.add('hidden');
        if (vinylDisc) vinylDisc.classList.remove('spinning');
        
        if (voiceAudioElement) {
            voiceAudioElement.pause();
        }
    }
    
    // Listen to real time updates of the audio element
    if (voiceAudioElement) {
        voiceAudioElement.addEventListener('timeupdate', () => {
            voiceCurrentTimeSeconds = Math.floor(voiceAudioElement.currentTime);
            updateVoiceProgressUI();
        });
        
        voiceAudioElement.addEventListener('loadedmetadata', () => {
            if (voiceAudioElement.duration && !isNaN(voiceAudioElement.duration)) {
                voiceDurationSeconds = Math.floor(voiceAudioElement.duration);
                const minutes = Math.floor(voiceDurationSeconds / 60);
                const seconds = Math.floor(voiceDurationSeconds % 60);
                if (voiceDuration) voiceDuration.textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;
            }
        });
        
        voiceAudioElement.addEventListener('ended', () => {
            pauseVoice();
            voiceCurrentTimeSeconds = 0;
            updateVoiceProgressUI();
            voiceAudioElement.currentTime = 0;
        });
    }
    
    function updateVoiceProgressUI() {
        const percentage = (voiceCurrentTimeSeconds / voiceDurationSeconds) * 100;
        if (voiceSlider) voiceSlider.value = percentage;
        
        const minutes = Math.floor(voiceCurrentTimeSeconds / 60);
        const seconds = Math.floor(voiceCurrentTimeSeconds % 60);
        if (voiceCurrentTime) voiceCurrentTime.textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;
        
        updateTranscriptHighlighting(voiceCurrentTimeSeconds);
    }
    
    if (voiceSlider) {
        voiceSlider.addEventListener('input', (e) => {
            const percentage = parseInt(e.target.value);
            voiceCurrentTimeSeconds = Math.round((percentage / 100) * voiceDurationSeconds);
            
            const minutes = Math.floor(voiceCurrentTimeSeconds / 60);
            const seconds = Math.floor(voiceCurrentTimeSeconds % 60);
            if (voiceCurrentTime) voiceCurrentTime.textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;
            
            updateTranscriptHighlighting(voiceCurrentTimeSeconds);
            
            if (voiceAudioElement) {
                voiceAudioElement.currentTime = voiceCurrentTimeSeconds;
            }
        });
    }
    
    function updateTranscriptHighlighting(currentTime) {
        let activeIndex = 0;
        transcriptLines.forEach((line, idx) => {
            const lineTime = parseInt(line.getAttribute('data-time'));
            if (currentTime >= lineTime) {
                activeIndex = idx;
            }
        });
        
        transcriptLines.forEach((line, idx) => {
            if (idx === activeIndex) {
                line.classList.add('active');
                
                if (transcriptScroll) {
                    const viewHeight = transcriptScroll.clientHeight;
                    const lineOffset = line.offsetTop;
                    const lineHeight = line.clientHeight;
                    transcriptScroll.scrollTo({
                        top: lineOffset - (viewHeight / 2) + (lineHeight / 2),
                        behavior: 'smooth'
                    });
                }
            } else {
                line.classList.remove('active');
            }
        });
    }

    // --- 11. Celebration Music Control Bar (Optional / Safe-checked) ---
    if (musicToggleBtn) {
        musicToggleBtn.addEventListener('click', () => {
            synth.toggle();
            updateMusicControlUI(synth.isPlaying);
        });
    }

    if (volumeSlider) {
        volumeSlider.addEventListener('input', (e) => {
            const volVal = parseInt(e.target.value);
            if (synth.masterVolume) {
                synth.masterVolume.gain.value = (volVal / 100) * 0.35;
            }
        });
    }

    // Visualizer linkage to synth chimes
    synth.onNotePlayed((note) => {
        const bars = document.querySelectorAll('#visualizer-bars .bar');
        bars.forEach(bar => {
            const randomHeight = Math.random() * 12 + 6;
            bar.style.height = `${randomHeight}px`;
            
            setTimeout(() => {
                bar.style.height = ''; 
            }, 250);
        });
    });

    function updateMusicControlUI(playing) {
        if (!iconPlay || !iconPause || !visualizerBars) return;
        if (playing) {
            iconPlay.classList.add('hidden');
            iconPause.classList.remove('hidden');
            visualizerBars.classList.add('playing');
        } else {
            iconPlay.classList.remove('hidden');
            iconPause.classList.add('hidden');
            visualizerBars.classList.remove('playing');
        }
    }

    // --- 12. Floating Action - Burst Confetti ---
    if (quickConfettiBtn) {
        quickConfettiBtn.addEventListener('click', () => {
            confetti.startShower();
            setTimeout(() => {
                confetti.stopShower();
            }, 2000);
        });
    }
});

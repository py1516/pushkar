class BirthdaySynth {
    constructor() {
        this.ctx = null;
        this.isPlaying = false;
        this.melodyTimeout = null;
        this.currentNoteIndex = 0;
        this.tempo = 130; // BPM
        this.onNotePlayedCallback = null;
        this.masterVolume = null;
        this.delayNode = null;

        // Notes of Happy Birthday in C major
        // duration: 1 = quarter note, 0.5 = eighth, 1.5 = dotted quarter, etc.
        this.melody = [
            { note: 'C4', freq: 261.63, duration: 0.75 },
            { note: 'C4', freq: 261.63, duration: 0.25 },
            { note: 'D4', freq: 293.66, duration: 1.0 },
            { note: 'C4', freq: 261.63, duration: 1.0 },
            { note: 'F4', freq: 349.23, duration: 1.0 },
            { note: 'E4', freq: 329.63, duration: 2.0 },
            
            { note: 'C4', freq: 261.63, duration: 0.75 },
            { note: 'C4', freq: 261.63, duration: 0.25 },
            { note: 'D4', freq: 293.66, duration: 1.0 },
            { note: 'C4', freq: 261.63, duration: 1.0 },
            { note: 'G4', freq: 392.00, duration: 1.0 },
            { note: 'F4', freq: 349.23, duration: 2.0 },
            
            { note: 'C4', freq: 261.63, duration: 0.75 },
            { note: 'C4', freq: 261.63, duration: 0.25 },
            { note: 'C5', freq: 523.25, duration: 1.0 },
            { note: 'A4', freq: 440.00, duration: 1.0 },
            { note: 'F4', freq: 349.23, duration: 1.0 },
            { note: 'E4', freq: 329.63, duration: 1.0 },
            { note: 'D4', freq: 293.66, duration: 2.0 },
            
            { note: 'Bb4', freq: 466.16, duration: 0.75 },
            { note: 'Bb4', freq: 466.16, duration: 0.25 },
            { note: 'A4', freq: 440.00, duration: 1.0 },
            { note: 'F4', freq: 349.23, duration: 1.0 },
            { note: 'G4', freq: 392.00, duration: 1.0 },
            { note: 'F4', freq: 349.23, duration: 2.0 }
        ];
    }

    init() {
        if (this.ctx) return;
        
        // Setup Audio Context
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();

        // Master Volume
        this.masterVolume = this.ctx.createGain();
        this.masterVolume.gain.value = 0.15; // Set a pleasant, unobtrusive volume

        // Delay Effect (for lush echo)
        this.delayNode = this.ctx.createDelay(1.0);
        this.delayNode.delayTime.value = 0.35; // 350ms echo
        
        const delayFeedback = this.ctx.createGain();
        delayFeedback.gain.value = 0.4; // 40% feedback

        // Connect delay feedback loop
        this.delayNode.connect(delayFeedback);
        delayFeedback.connect(this.delayNode);

        // Routing: Synth -> masterVolume -> destination
        // Routing: Synth -> delayNode -> masterVolume -> destination
        this.delayNode.connect(this.masterVolume);
        this.masterVolume.connect(this.ctx.destination);
    }

    playTone(freq, duration) {
        if (!this.ctx) this.init();
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        const now = this.ctx.currentTime;
        
        // 1. Warm base wave (Triangle)
        const osc1 = this.ctx.createOscillator();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, now);

        // 2. High chime wave (Sine wave playing octave higher)
        const osc2 = this.ctx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq * 2, now);

        // Subtly detune for richness
        osc2.detune.setValueAtTime(8, now);

        // Gain (Envelope) Node
        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(0, now);
        
        // Chime envelope (fast attack, decaying ring)
        gainNode.gain.linearRampToValueAtTime(0.6, now + 0.02); // attack
        gainNode.gain.exponentialRampToValueAtTime(0.1, now + 0.15); // decay
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration - 0.05); // release

        // Connect everything
        osc1.connect(gainNode);
        osc2.connect(gainNode);
        
        gainNode.connect(this.masterVolume);
        gainNode.connect(this.delayNode); // send to echo channel

        osc1.start(now);
        osc2.start(now);
        
        osc1.stop(now + duration);
        osc2.stop(now + duration);
    }

    start() {
        this.init();
        if (this.isPlaying) return;
        this.isPlaying = true;
        this.currentNoteIndex = 0;
        this.playNextNote();
    }

    stop() {
        this.isPlaying = false;
        if (this.melodyTimeout) {
            clearTimeout(this.melodyTimeout);
            this.melodyTimeout = null;
        }
    }

    toggle() {
        if (this.isPlaying) {
            this.stop();
        } else {
            this.start();
        }
    }

    onNotePlayed(callback) {
        this.onNotePlayedCallback = callback;
    }

    playNextNote() {
        if (!this.isPlaying) return;

        const currentNote = this.melody[this.currentNoteIndex];
        const beatDuration = 60 / this.tempo; // time of 1 quarter note
        const noteDurationSeconds = currentNote.duration * beatDuration;

        // Play the chime
        this.playTone(currentNote.freq, noteDurationSeconds);

        // Trigger visualizer updates
        if (this.onNotePlayedCallback) {
            this.onNotePlayedCallback(currentNote);
        }

        // Advance index with looping
        this.currentNoteIndex = (this.currentNoteIndex + 1) % this.melody.length;

        // Schedule next note
        // Wait slightly longer than the tone duration to prevent overlapping chime tails
        this.melodyTimeout = setTimeout(() => {
            this.playNextNote();
        }, noteDurationSeconds * 1000);
    }
}

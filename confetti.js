class ConfettiManager {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.active = false;
        this.isShowerActive = false;
        this.wind = 0;
        this.targetWind = 0;
        this.colors = [
            '#FFDF00', // Metallic Gold
            '#D4AF37', // Antique Gold
            '#F0E68C', // Khaki Gold
            '#E6C280', // Champagne Gold
            '#B57EDC', // Soft lavender metallic
            '#FFC0CB', // Rose Gold accent
            '#E0E0E0', // Sparkling Silver
            '#FFFFFF'  // Pure White
        ];

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Add gentle wind tracking based on mouse position
        window.addEventListener('mousemove', (e) => {
            const width = window.innerWidth;
            // Mouse in center is 0 wind, left is negative wind, right is positive wind
            this.targetWind = ((e.clientX / width) - 0.5) * 2;
        });

        // Decay wind back to normal when mouse leaves
        window.addEventListener('mouseleave', () => {
            this.targetWind = 0;
        });
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticle(x, y, isBurst = false) {
        const angle = isBurst ? Math.random() * Math.PI * 2 : Math.PI * 0.5 + (Math.random() * 0.4 - 0.2);
        const speed = isBurst ? Math.random() * 12 + 6 : Math.random() * 2 + 1;
        
        return {
            x: x,
            y: y,
            size: Math.random() * 8 + 6,
            aspectRatio: Math.random() * 0.6 + 0.4,
            color: this.colors[Math.floor(Math.random() * this.colors.length)],
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() * 4 - 2) * 5,
            vx: Math.cos(angle) * speed,
            vy: isBurst ? Math.sin(angle) * speed : speed,
            gravity: isBurst ? 0.35 : 0.15,
            drag: isBurst ? 0.96 : 0.99,
            opacity: 1,
            fadeSpeed: isBurst ? Math.random() * 0.008 + 0.004 : 0
        };
    }

    startShower() {
        this.isShowerActive = true;
        if (this.particles.length === 0) {
            // Pre-populate some particles so it starts immediately
            for (let i = 0; i < 50; i++) {
                const px = Math.random() * this.canvas.width;
                const py = Math.random() * this.canvas.height - this.canvas.height;
                this.particles.push(this.createParticle(px, py, false));
                this.particles[this.particles.length - 1].y = Math.random() * this.canvas.height;
            }
        }
        if (!this.active) {
            this.active = true;
            this.tick();
        }
    }

    stopShower() {
        this.isShowerActive = false;
    }

    burst(x, y, count = 150) {
        for (let i = 0; i < count; i++) {
            this.particles.push(this.createParticle(x, y, true));
        }
        if (!this.active) {
            this.active = true;
            this.tick();
        }
    }

    tick() {
        if (!this.isShowerActive && this.particles.length === 0) {
            this.active = false;
            return;
        }

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Smoothly interpolate wind
        this.wind += (this.targetWind - this.wind) * 0.05;

        // Spawn new particles from top if active shower is running
        if (this.isShowerActive && this.particles.length < 150 && Math.random() < 0.4) {
            const px = Math.random() * this.canvas.width;
            const py = -20;
            this.particles.push(this.createParticle(px, py, false));
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            // Apply physics
            p.vx += this.wind * 0.1;
            p.vx *= p.drag;
            p.vy += p.gravity;
            p.vy *= p.drag;
            
            p.x += p.vx;
            p.y += p.vy;
            p.rotation += p.rotationSpeed;

            if (p.fadeSpeed > 0) {
                p.opacity -= p.fadeSpeed;
            }

            // Remove out of bounds or faded particles
            if (p.y > this.canvas.height + 20 || p.x < -20 || p.x > this.canvas.width + 20 || p.opacity <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            // Draw particle
            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate((p.rotation * Math.PI) / 180);
            this.ctx.scale(1, p.aspectRatio);
            
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.opacity;
            
            // Draw a shiny diamond/rectangle shape
            this.ctx.beginPath();
            this.ctx.rect(-p.size / 2, -p.size / 2, p.size, p.size);
            this.ctx.fill();
            this.ctx.restore();
        }

        requestAnimationFrame(() => this.tick());
    }
}

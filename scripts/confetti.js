/**
 * Independence Day Web App - Tricolor Canvas Confetti & Particle Engine
 * Custom high-performance particle renderer for celebratory effects.
 */

class TricolorConfetti {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            // Create canvas if it doesn't exist
            this.canvas = document.createElement('canvas');
            this.canvas.id = canvasId;
            document.body.appendChild(this.canvas);
        }
        // Always apply fixed overlay styling so confetti overlays the whole page
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100vw';
        this.canvas.style.height = '100vh';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '9999';
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.isRaining = false;
        this.rainTimer = null;
        
        // Colors: Saffron, White, India Green, and Shiny Gold
        this.colors = [
            '#FF9933', // Saffron
            '#FFFFFF', // White
            '#138808', // India Green
            '#FFD700'  // Gold (glowing accent)
        ];

        // Traditional Flower colors: Marigold Orange/Yellow, Jasmine White, Rose Red/Pink
        this.flowerColors = [
            '#FF9933', // Marigold Orange
            '#FFCC00', // Marigold Yellow
            '#FFFFFF', // Jasmine White
            '#FF3366', // Rose Red
            '#E91E63', // Rose Pink
            '#D81B60', // Rose Magenta
            '#138808'  // India Green
        ];

        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.loop = this.loop.bind(this);
        requestAnimationFrame(this.loop);
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticle(x, y, isBurst = false) {
        const size = Math.random() * 9 + 7;
        const typeRand = Math.random();
        let type;
        if (typeRand < 0.25) {
            type = 'flower';
        } else if (typeRand < 0.50) {
            type = 'petal';
        } else if (typeRand < 0.75) {
            type = 'rect';
        } else {
            type = 'circle';
        }

        const color = (type === 'flower' || type === 'petal')
            ? this.flowerColors[Math.floor(Math.random() * this.flowerColors.length)]
            : this.colors[Math.floor(Math.random() * this.colors.length)];
        
        let vx, vy;
        if (isBurst) {
            // Radial burst velocity
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 10 + 5;
            vx = Math.cos(angle) * speed;
            vy = Math.sin(angle) * speed - (Math.random() * 3 + 2); // bias upwards
            
            if (type === 'flower' || type === 'petal') {
                vx *= 0.8;
                vy *= 0.8;
            }
        } else {
            // Soft falling rain velocity
            if (type === 'flower' || type === 'petal') {
                vx = Math.random() * 3 - 1.5; // wider sway
                vy = Math.random() * 1.5 + 1.2; // slower fall
            } else {
                vx = Math.random() * 2 - 1;
                vy = Math.random() * 3 + 2;
            }
        }

        return {
            x: x,
            y: y,
            size: size,
            color: color,
            vx: vx,
            vy: vy,
            rotation: Math.random() * 360,
            rotationSpeed: (type === 'flower' || type === 'petal') ? Math.random() * 4 - 2 : Math.random() * 10 - 5,
            opacity: 1,
            decay: isBurst 
                ? ((type === 'flower' || type === 'petal') ? Math.random() * 0.010 + 0.005 : Math.random() * 0.015 + 0.008)
                : Math.random() * 0.005 + 0.002,
            type: type,
            tilt: Math.random() * 10,
            tiltSpeed: (type === 'flower' || type === 'petal') ? Math.random() * 0.02 + 0.01 : Math.random() * 0.04 + 0.02
        };
    }

    burst(x, y, count = 100) {
        for (let i = 0; i < count; i++) {
            this.particles.push(this.createParticle(x, y, true));
        }
    }

    startRain() {
        if (this.isRaining) return;
        this.isRaining = true;
        
        const spawn = () => {
            if (!this.isRaining) return;
            // Spawn 3 particles at random X values at the top
            for (let i = 0; i < 3; i++) {
                this.particles.push(this.createParticle(Math.random() * this.canvas.width, -20, false));
            }
            this.rainTimer = setTimeout(spawn, 100);
        };
        spawn();
    }

    stopRain() {
        this.isRaining = false;
        if (this.rainTimer) {
            clearTimeout(this.rainTimer);
            this.rainTimer = null;
        }
    }

    loop() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            // Apply physics
            p.x += p.vx;
            p.y += p.vy;
            p.vy += (p.type === 'flower' || p.type === 'petal') ? 0.08 : 0.15; // lighter gravity for flowers
            p.vx *= 0.98; // air resistance
            p.rotation += p.rotationSpeed;
            p.opacity -= p.decay;
            p.tilt += p.tiltSpeed;

            // Extra fluttering/sway side-to-side for flowers/petals
            if (p.type === 'flower' || p.type === 'petal') {
                p.x += Math.sin(p.tilt) * 0.4;
            }

            if (p.opacity <= 0 || p.y > this.canvas.height || p.x < -50 || p.x > this.canvas.width + 50) {
                this.particles.splice(i, 1);
                continue;
            }

            // Draw particle
            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate((p.rotation * Math.PI) / 180);
            this.ctx.globalAlpha = p.opacity;
            this.ctx.fillStyle = p.color;

            if (p.type === 'rect') {
                this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * (Math.sin(p.tilt) + 1) / 2);
            } else if (p.type === 'circle') {
                this.ctx.beginPath();
                this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                this.ctx.fill();
            } else if (p.type === 'flower') {
                // Draw a beautiful 5-petal flower
                const petals = 5;
                const r = p.size;
                this.ctx.beginPath();
                for (let j = 0; j < petals; j++) {
                    const angle = (j * 2 * Math.PI) / petals;
                    const nextAngle = ((j + 1) * 2 * Math.PI) / petals;
                    const midAngle = (angle + nextAngle) / 2;
                    
                    const x1 = Math.cos(angle) * r * 0.3;
                    const y1 = Math.sin(angle) * r * 0.3;
                    const cx = Math.cos(midAngle) * r * 1.25;
                    const cy = Math.sin(midAngle) * r * 1.25;
                    const x2 = Math.cos(nextAngle) * r * 0.3;
                    const y2 = Math.sin(nextAngle) * r * 0.3;
                    
                    if (j === 0) {
                        this.ctx.moveTo(x1, y1);
                    } else {
                        this.ctx.lineTo(x1, y1);
                    }
                    this.ctx.quadraticCurveTo(cx, cy, x2, y2);
                }
                this.ctx.closePath();
                this.ctx.fill();
                
                // Draw a yellow center for the flower
                this.ctx.beginPath();
                this.ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
                this.ctx.fillStyle = '#FFD700'; // Marigold yellow/gold center
                this.ctx.fill();
            } else if (p.type === 'petal') {
                // Draw a teardrop-shaped rose/marigold petal
                const r = p.size * 1.1;
                this.ctx.beginPath();
                this.ctx.moveTo(0, -r / 2);
                this.ctx.bezierCurveTo(-r, -r / 2, -r, r / 2, 0, r);
                this.ctx.bezierCurveTo(r, r / 2, r, -r / 2, 0, -r / 2);
                this.ctx.fill();
            }

            // Subtle glow for gold/marigold particles
            if (p.color === '#FFD700' || p.color === '#FFCC00') {
                this.ctx.shadowBlur = 8;
                this.ctx.shadowColor = p.color;
            }

            this.ctx.restore();
        }

        requestAnimationFrame(this.loop);
    }
}

// Export class or attach to window for global access
window.TricolorConfetti = TricolorConfetti;

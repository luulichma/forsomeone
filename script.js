// ========================
// Valentine Website — Main Script
// Particles, Scroll Animations, Interactions
// ========================

document.addEventListener('DOMContentLoaded', () => {
    // --- Loading Screen ---
    setTimeout(() => {
        document.getElementById('loading-screen').classList.add('hidden');
    }, 2500);

    // --- Particle Hearts Background ---
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    const PARTICLE_COUNT = 40;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + 20;
            this.size = Math.random() * 8 + 4;
            this.speedY = Math.random() * 0.8 + 0.3;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.4 + 0.1;
            this.fade = 0.0003 + Math.random() * 0.0005;
        }
        update() {
            this.y -= this.speedY;
            this.x += this.speedX + Math.sin(this.y * 0.01) * 0.3;
            this.opacity -= this.fade;
            if (this.opacity <= 0 || this.y < -20) this.reset();
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = `hsl(${340 + Math.random() * 20}, 80%, 65%)`;
            ctx.font = `${this.size}px serif`;
            ctx.fillText('♥', this.x, this.y);
            ctx.restore();
        }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = new Particle();
        p.y = Math.random() * canvas.height;
        particles.push(p);
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // --- Sparkle cursor effect ---
    const sparkles = ['✨', '💕', '💗', '⭐', '🌟'];
    let sparkleThrottle = 0;
    document.addEventListener('mousemove', (e) => {
        sparkleThrottle++;
        if (sparkleThrottle % 8 !== 0) return;
        const el = document.createElement('span');
        el.className = 'sparkle';
        el.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
        el.style.left = e.clientX + 'px';
        el.style.top = e.clientY + 'px';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1000);
    });

    // --- Scroll-based section reveal ---
    const observerOpts = { threshold: 0.2, rootMargin: '0px' };
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOpts);

    document.querySelectorAll('.reason-card, .timeline-item').forEach(el => {
        revealObserver.observe(el);
    });

    // --- Nav dots active state ---
    const sections = document.querySelectorAll('.section');
    const dots = document.querySelectorAll('.dot');
    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                dots.forEach(d => d.classList.remove('active'));
                const id = entry.target.id;
                const activeDot = document.querySelector(`.dot[data-section="${id}"]`);
                if (activeDot) activeDot.classList.add('active');
            }
        });
    }, { threshold: 0.4 });
    sections.forEach(s => navObserver.observe(s));

    // --- Envelope click → open letter ---
    const envelope = document.getElementById('envelope');
    const letterPaper = document.getElementById('letter-paper');
    let letterOpened = false;

    envelope.addEventListener('click', () => {
        if (letterOpened) return;
        letterOpened = true;
        envelope.classList.add('opened');
        setTimeout(() => letterPaper.classList.add('visible'), 400);
    });

    // --- Surprise button → modal + fireworks ---
    const surpriseBtn = document.getElementById('surprise-btn');
    const modal = document.getElementById('surprise-modal');
    const modalClose = document.getElementById('modal-close');
    const btnYes = document.getElementById('btn-yes');
    const btnNo = document.getElementById('btn-no');
    const modalResult = document.getElementById('modal-result');
    const fwCanvas = document.getElementById('fireworks-canvas');
    const fwCtx = fwCanvas.getContext('2d');

    surpriseBtn.addEventListener('click', () => {
        modal.classList.add('active');
    });

    modalClose.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    btnYes.addEventListener('click', () => {
        modalResult.innerHTML = '🎉 YESSS! Vậy là có cơ hội rồi nha! 🥰✨✨✨';
        btnYes.style.display = 'none';
        btnNo.style.display = 'none';
        launchFireworks();
    });

    // "No" button runs away
    let noClickCount = 0;
    btnNo.addEventListener('click', () => {
        noClickCount++;
        if (noClickCount >= 3) {
            modalResult.innerHTML = 'Hehe, cậu đừng chạy nữa! Cho tớ cơ hội đi mà 🥺💕';
            btnNo.textContent = 'Thôi, OK! 💕';
            btnNo.className = 'btn-yes';
            btnNo.onclick = () => {
                modalResult.innerHTML = '🎉 Tớ biết mà! Hẹn cậu sớm nha hihi 🥰✨';
                btnYes.style.display = 'none';
                btnNo.style.display = 'none';
                launchFireworks();
            };
            return;
        }
        const rx = Math.random() * 200 - 100;
        const ry = Math.random() * 100 - 50;
        btnNo.style.transform = `translate(${rx}px, ${ry}px)`;
        modalResult.innerHTML = ['Ấn nhầm rồi à? 😏', 'Từ từ, tìm hiểu đã mà! 🥺', 'Không trốn được đâu! 💕'][noClickCount - 1];
    });

    // --- Fireworks ---
    let fwParticles = [];
    let fwRunning = false;

    function launchFireworks() {
        fwCanvas.width = window.innerWidth;
        fwCanvas.height = window.innerHeight;
        fwCanvas.classList.add('active');
        fwRunning = true;

        for (let burst = 0; burst < 8; burst++) {
            setTimeout(() => createBurst(
                Math.random() * fwCanvas.width * 0.6 + fwCanvas.width * 0.2,
                Math.random() * fwCanvas.height * 0.5 + 50
            ), burst * 400);
        }
        animateFireworks();
        setTimeout(() => {
            fwRunning = false;
            setTimeout(() => fwCanvas.classList.remove('active'), 2000);
        }, 5000);
    }

    function createBurst(x, y) {
        const colors = ['#ff6b9d', '#fda4af', '#fde68a', '#fb7185', '#f43f5e', '#e11d48', '#ff9ff3', '#feca57'];
        for (let i = 0; i < 50; i++) {
            const angle = (Math.PI * 2 / 50) * i;
            const speed = Math.random() * 4 + 2;
            fwParticles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: 0.01 + Math.random() * 0.02,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 3 + 1
            });
        }
    }

    function animateFireworks() {
        fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
        fwParticles.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.04;
            p.life -= p.decay;
            if (p.life <= 0) { fwParticles.splice(i, 1); return; }
            fwCtx.save();
            fwCtx.globalAlpha = p.life;
            fwCtx.fillStyle = p.color;
            fwCtx.shadowBlur = 8;
            fwCtx.shadowColor = p.color;
            fwCtx.beginPath();
            fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            fwCtx.fill();
            fwCtx.restore();
        });
        if (fwRunning || fwParticles.length > 0) requestAnimationFrame(animateFireworks);
    }

    // --- Background music (Web Audio API gentle tone) ---
    const musicBtn = document.getElementById('music-toggle');
    let audioCtx, isPlaying = false;

    function createMusic() {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
        let noteIndex = 0;
        const gainNode = audioCtx.createGain();
        gainNode.gain.value = 0.05;
        gainNode.connect(audioCtx.destination);

        function playNote() {
            if (!isPlaying) return;
            const osc = audioCtx.createOscillator();
            const noteGain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.value = notes[noteIndex % notes.length];
            noteGain.gain.setValueAtTime(0.08, audioCtx.currentTime);
            noteGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);
            osc.connect(noteGain);
            noteGain.connect(gainNode);
            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 1.5);
            noteIndex++;
            setTimeout(playNote, 800);
        }
        playNote();
    }

    musicBtn.addEventListener('click', () => {
        isPlaying = !isPlaying;
        musicBtn.classList.toggle('playing', isPlaying);
        if (isPlaying) {
            if (!audioCtx) createMusic();
            else audioCtx.resume();
        } else if (audioCtx) {
            audioCtx.suspend();
        }
    });

    // --- Smooth scroll for nav dots ---
    dots.forEach(dot => {
        dot.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.getElementById(dot.dataset.section);
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });
});

    // ===================== 1. FONDO GEOMÉTRICO DINÁMICO =====================
    const bgCanvas = document.createElement('canvas');
    bgCanvas.id = 'bg-canvas';
    document.body.prepend(bgCanvas);
    const ctx = bgCanvas.getContext('2d');

    let width, height;
    let time = 0;
    let nodes = [];
    const NODE_COUNT = 60;

    function initBgCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        bgCanvas.width = width;
        bgCanvas.height = height;
        nodes = [];
        for (let i = 0; i < NODE_COUNT; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: 2 + Math.random() * 3,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
            });
        }
    }

    function drawGeometric() {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = '#030614';
        ctx.fillRect(0, 0, width, height);
        
        for (let n of nodes) {
            n.x += n.speedX;
            n.y += n.speedY;
            if (n.x < -20) n.x = width + 20;
            if (n.x > width + 20) n.x = -20;
            if (n.y < -20) n.y = height + 20;
            if (n.y > height + 20) n.y = -20;
            
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.radius + Math.sin(time + n.x) * 1.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 200, 255, 0.8)`;
            ctx.fill();
            ctx.shadowBlur = 12;
            ctx.shadowColor = '#0ff';
        }
        // Conexiones
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                let dx = nodes[i].x - nodes[j].x;
                let dy = nodes[i].y - nodes[j].y;
                let dist = Math.hypot(dx, dy);
                if (dist < 140) {
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.strokeStyle = `rgba(0, 200, 255, ${0.2 * (1 - dist / 140)})`;
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                }
            }
        }
        // Polígonos flotantes
        for (let ang = 0; ang < Math.PI * 2; ang += Math.PI / 8) {
            let x1 = width / 2 + Math.sin(time * 0.5 + ang) * 150;
            let y1 = height / 2 + Math.cos(time * 0.3 + ang) * 100;
            ctx.beginPath();
            ctx.arc(x1, y1, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#0ff7';
            ctx.fill();
        }
        time += 0.02;
        requestAnimationFrame(drawGeometric);
    }

    window.addEventListener('resize', () => {
        initBgCanvas();
    });
    initBgCanvas();
    drawGeometric();

    // ===================== 2. PARTÍCULAS CON EL MOUSE =====================
    const particleCanvas = document.createElement('canvas');
    particleCanvas.id = 'particle-canvas';
    document.body.appendChild(particleCanvas);
    const pCtx = particleCanvas.getContext('2d');
    let particles = [];

    function resizeParticleCanvas() {
        particleCanvas.width = window.innerWidth;
        particleCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeParticleCanvas);
    resizeParticleCanvas();

    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 5 + 2;
            this.speedX = (Math.random() - 0.5) * 2.2;
            this.speedY = (Math.random() - 0.5) * 2.2;
            this.life = 1.0;
            this.color = `hsl(${180 + Math.random() * 60}, 100%, 60%)`;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life -= 0.025;
            this.size *= 0.99;
            return this.life > 0;
        }
        draw() {
            pCtx.globalAlpha = this.life * 0.8;
            pCtx.beginPath();
            pCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            pCtx.fillStyle = this.color;
            pCtx.fill();
            pCtx.shadowBlur = 8;
            pCtx.shadowColor = '#0ff';
        }
    }

    function addParticles(e) {
        for (let i = 0; i < 6; i++) {
            particles.push(new Particle(e.clientX + (Math.random() - 0.5) * 14, e.clientY + (Math.random() - 0.5) * 14));
        }
    }
    document.addEventListener('mousemove', addParticles);

    function animateParticles() {
        pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
        for (let i = 0; i < particles.length; i++) {
            let alive = particles[i].update();
            particles[i].draw();
            if (!alive) {
                particles.splice(i, 1);
                i--;
            }
        }
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // ===================== 3. EFECTO PARALLAX EN TARJETAS Y HERO =====================
    const parallaxElements = document.querySelectorAll('.nieto, .hero-content');
    parallaxElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            el.style.transform = `perspective(1000px) rotateY(${x * 12}deg) rotateX(${y * -12}deg) translateZ(10px)`;
        });
        el.addEventListener('mouseleave', () => {
            el.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0px)';
        });
    });

    // Cambio de color en tarjetas
    document.querySelectorAll('.nieto').forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.borderImage = 'linear-gradient(45deg, #0ff, #ff00cc) 1';
            card.style.boxShadow = '0 0 35px cyan';
        });
        card.addEventListener('mouseleave', () => {
            card.style.borderImage = '';
            card.style.boxShadow = '';
        });
    });

    // ===================== 4. SLIDER =====================
    const slides = document.querySelectorAll('.slide');
    const dotsContainer = document.getElementById('dotsContainer');
    let currentIndex = 0;
    let intervalId;
    let isPaused = false;

    function createDots() {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = '';
        slides.forEach((_, i) => {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (i === currentIndex) dot.classList.add('activo');
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        });
    }

    function updateDots() {
        document.querySelectorAll('.dot').forEach((dot, idx) => {
            if (idx === currentIndex) dot.classList.add('activo');
            else dot.classList.remove('activo');
        });
    }

    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.classList.remove('activo');
            if (i === index) slide.classList.add('activo');
        });
        currentIndex = index;
        updateDots();
    }

    window.avanzar = function() {
        let newIndex = (currentIndex + 1) % slides.length;
        showSlide(newIndex);
        resetAutoPlay();
    };

    window.retroceder = function() {
        let newIndex = (currentIndex - 1 + slides.length) % slides.length;
        showSlide(newIndex);
        resetAutoPlay();
    };

    function goToSlide(idx) {
        if (idx >= 0 && idx < slides.length) showSlide(idx);
        resetAutoPlay();
    }

    function startAutoPlay() {
        if (intervalId) clearInterval(intervalId);
        intervalId = setInterval(() => {
            if (!isPaused) window.avanzar();
        }, 4500);
    }

    window.pausar = function() { isPaused = true; };
    window.reanudar = function() { isPaused = false; };

    function resetAutoPlay() {
        if (intervalId) clearInterval(intervalId);
        startAutoPlay();
    }

    createDots();
    startAutoPlay();

    // ===================== 5. GENERAR CÓDIGO QR =====================
    // El QR apunta a la URL actual (puedes cambiarla por la que quieras)
    const qrUrl = window.location.href;
    new QRCode(document.getElementById("qrcode"), {
        text: qrUrl,
        width: 70,
        height: 70,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });
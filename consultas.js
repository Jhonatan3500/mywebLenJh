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

    // ===================== 3. EFECTO PARALLAX EN TARJETAS =====================
    const cards = document.querySelectorAll('.form-card, .chat-card, .hero');
    cards.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            el.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${y * -6}deg) translateZ(3px)`;
        });
        el.addEventListener('mouseleave', () => {
            el.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0px)';
        });
    });

    // ===================== 4. CHAT BOX - RESPUESTAS PREGUNTAS FRECUENTES =====================
    const chatContainer = document.getElementById('chatMessages');
    
    function addMessage(text, isUser = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${isUser ? 'user' : 'bot'}`;
        msgDiv.innerHTML = `<div class="bubble">${isUser ? '<i class="fas fa-user-astronaut"></i> ' : '<i class="fas fa-robot"></i> '}${text}</div>`;
        chatContainer.appendChild(msgDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    // Respuestas predefinidas
    const respuestas = {
        1: "📌 Para el curso de Java necesitas: <br> - Conocimientos básicos de lógica de programación. <br> - Tener instalado JDK 17+ y un IDE (IntelliJ o Eclipse). <br> - Muchas ganas de aprender. ¡No necesitas experiencia previa en Java!",
        2: "🎓 ¡Sí! Al finalizar cada curso con calificación aprobatoria, recibirás un certificado digital avalado por Skynet Academy con código QR. Además, puedes solicitar constancias de participación.",
        3: "🛒 Para hacer pedidos de productos tecnológicos (laptops, monitores, periféricos): <br> - Visita nuestra sección 'Pedidos' en el menú. <br> - Completa el formulario con tus datos y productos deseados. <br> - En 24 horas hábiles recibirás un correo con la confirmación y opciones de pago."
    };

    // Escuchar botones
    const btns = document.querySelectorAll('.faq-btn');
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            const qId = btn.getAttribute('data-question');
            let pregunta = "";
            if (qId === "1") pregunta = "¿Qué requisitos necesito para el curso de Java?";
            else if (qId === "2") pregunta = "¿Se otorgan certificados al finalizar los cursos?";
            else if (qId === "3") pregunta = "¿Cómo hago un pedido de productos tecnológicos?";
            addMessage(pregunta, true);
            setTimeout(() => {
                addMessage(respuestas[qId], false);
            }, 300);
        });
    });

    // Animación extra: cambio de border en inputs al pasar mouse
    const inputs = document.querySelectorAll('input, textarea');
    inputs.forEach(inp => {
        inp.addEventListener('mouseenter', () => inp.style.borderColor = '#ff00cc');
        inp.addEventListener('mouseleave', () => inp.style.borderColor = 'rgba(0, 255, 255, 0.4)');
    });
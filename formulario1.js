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
    
    // Nodos brillantes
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
    // Conexiones tipo red neuronal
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

// ===================== 2. PARTÍCULAS CON EL MOUSE (ESTELA CIAN) =====================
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

// ===================== 3. EFECTO DE MOVIMIENTO DE CAPAS (PARALLAX) EN EL FORMULARIO =====================
const formContainer = document.querySelector('.Contenedor');
if (formContainer) {
    formContainer.addEventListener('mousemove', (e) => {
        const rect = formContainer.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        formContainer.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${y * -8}deg) translateZ(5px)`;
    });
    formContainer.addEventListener('mouseleave', () => {
        formContainer.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0px)';
    });
}

// ===================== 4. EFECTOS INTERACTIVOS EN INPUTS, SELECT, TEXTAREA Y BOTÓN =====================
const elementos = document.querySelectorAll('input, select, textarea');
elementos.forEach(el => {
    el.addEventListener('mouseenter', () => {
        el.style.borderColor = '#ff00cc';
        el.style.boxShadow = '0 0 15px #ff00cc';
    });
    el.addEventListener('mouseleave', () => {
        el.style.borderColor = 'rgba(0, 255, 255, 0.4)';
        el.style.boxShadow = 'none';
    });
});

const btn = document.querySelector('button');
if (btn) {
    btn.addEventListener('mouseenter', () => {
        btn.style.letterSpacing = '6px';
        btn.style.transform = 'scale(1.02)';
    });
    btn.addEventListener('mouseleave', () => {
        btn.style.letterSpacing = '2px';
        btn.style.transform = 'scale(1)';
    });
}

// ===================== 5. VALIDACIÓN Y ANIMACIÓN DE ENVÍO =====================
const form = document.querySelector('form');
if (form) {
    form.addEventListener('submit', (e) => {
        // Validaciones mínimas
        const nombre = document.getElementById('nombre');
        const apellido = document.getElementById('apellido');
        const orario = document.getElementById('orario');
        const curso = document.getElementById('curso');
        
        if (!nombre.value.trim() || !apellido.value.trim()) {
            e.preventDefault();
            alert('⚠️ Por favor, completa tu nombre y apellidos.');
            return;
        }
        if (orario.selectedOptions.length === 0) {
            e.preventDefault();
            alert('⚠️ Selecciona al menos un horario (Mañana, Tarde o Noche).');
            return;
        }
        if (curso.selectedOptions.length === 0) {
            e.preventDefault();
            alert('⚠️ Selecciona al menos un curso (usa Ctrl/Cmd para elegir varios).');
            return;
        }
        
        // Efecto visual de envío
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
        btn.disabled = true;
        setTimeout(() => {
            btn.disabled = false;
            btn.innerHTML = 'Enviar';
        }, 2000);
        // El formulario se enviará realmente a la URL (corregir action si es necesario)
    });
}

// Corrección del action del formulario (el HTML tiene "https://formsubmit.c/..." le falta "o")
if (form && form.action === "https://formsubmit.c/jhontanramos756@gmail.com") {
    form.action = "https://formsubmit.co/jhontanramos756@gmail.com";
}
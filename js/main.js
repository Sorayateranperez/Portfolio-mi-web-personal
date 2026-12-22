// 1. Scroll suave
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId && targetId.length > 1) {
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });
});

// 2. Tilt 3D en tarjeta avatar (escritorio)
const idCard = document.querySelector('.id-card-outer');
const heroRight = document.querySelector('.hero-right');
if (idCard && heroRight) {
    heroRight.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 768) return;
        const rect = idCard.getBoundingClientRect();
        const rotateX = ((e.clientY - rect.top - rect.height / 2) / (rect.height / 2)) * -8;
        const rotateY = ((e.clientX - rect.left - rect.width / 2) / (rect.width / 2)) * 8;
        idCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });
    heroRight.addEventListener('mouseleave', () => {
        idCard.style.transform = '';
    });
}

// 3. Arrastrar/mover tarjetas con el dedo o ratón
document.querySelectorAll('.touch-card').forEach((card) => {
    let startX = 0;
    let active = false;

    card.addEventListener('pointerdown', (e) => {
        if (e.target.closest('a, button')) return;
        startX = e.clientX;
        active = true;
        card.classList.add('is-touched');
    }, { passive: true });

    card.addEventListener('pointermove', (e) => {
        if (!active) return;
        const dx = Math.max(-36, Math.min(36, e.clientX - startX));
        if (Math.abs(dx) > 6) {
            card.classList.add('is-dragging');
            card.style.setProperty('--drag-x', `${dx}`);
        }
    }, { passive: true });

    const release = () => {
        active = false;
        card.classList.remove('is-dragging', 'is-touched');
        card.style.removeProperty('--drag-x');
    };

    card.addEventListener('pointerup', release, { passive: true });
    card.addEventListener('pointercancel', release, { passive: true });
    card.addEventListener('pointerleave', release, { passive: true });
});

// 4. Scramble en títulos de proyectos
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789//_#';
document.querySelectorAll('.dossier-wrapper').forEach((card) => {
    const title = card.querySelector('.dossier-content h3');
    if (!title) return;
    card.addEventListener('mouseenter', () => {
        const originalText = title.dataset.original || title.textContent;
        title.dataset.original = originalText;
        let iteration = 0;
        clearInterval(title.scrambleInterval);
        title.scrambleInterval = setInterval(() => {
            title.textContent = originalText
                .split('')
                .map((letter, idx) => (letter === ' ' || idx < iteration ? originalText[idx] : chars[Math.floor(Math.random() * chars.length)]))
                .join('');
            if (iteration >= originalText.length) clearInterval(title.scrambleInterval);
            iteration += 1 / 2;
        }, 20);
    });
});

// 5. Onda por letra en nombre del perfil
const profileWaveName = document.getElementById('profileWaveName');
const aboutMain = document.querySelector('.about-main-wrapper');
if (profileWaveName) {
    const rawName = profileWaveName.textContent.trim();
    profileWaveName.innerHTML = '';
    let charIndex = 0;
    Array.from(rawName).forEach((ch) => {
        if (ch === ' ') {
            const sp = document.createElement('span');
            sp.className = 'wave-space';
            sp.innerHTML = '&nbsp;';
            profileWaveName.appendChild(sp);
        } else {
            const span = document.createElement('span');
            span.className = 'wave-char';
            span.style.setProperty('--i', charIndex++);
            span.textContent = ch;
            profileWaveName.appendChild(span);
        }
    });
    const triggerWave = () => {
        profileWaveName.classList.remove('is-waving');
        void profileWaveName.offsetWidth;
        profileWaveName.classList.add('is-waving');
    };
    if (aboutMain) aboutMain.addEventListener('mouseenter', triggerWave);
    profileWaveName.addEventListener('click', triggerWave);
}

// 6. Slider infinito para Stack (vuelve al principio/final al llegar al límite)
const stackSlider = document.getElementById('stackSlider');
if (stackSlider) {
    const baseCards = Array.from(stackSlider.children);
    baseCards.forEach((c) => stackSlider.appendChild(c.cloneNode(true)));

    const normalizeLoop = () => {
        const half = stackSlider.scrollWidth / 2;
        if (stackSlider.scrollLeft >= half) stackSlider.scrollLeft -= half;
        if (stackSlider.scrollLeft <= 0) stackSlider.scrollLeft += half;
    };

    document.querySelectorAll('.slider-arrow[data-slider="stackSlider"]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const step = Math.max(180, stackSlider.clientWidth * 0.55);
            stackSlider.scrollLeft += btn.dataset.dir === 'prev' ? -step : step;
            setTimeout(normalizeLoop, 360);
        });
    });

    stackSlider.addEventListener('scroll', normalizeLoop, { passive: true });
}

// 7. Cilindro 3D de mascotas + swipe táctil
const charSheets = Array.from(document.querySelectorAll('.char-sheet'));
const rosterDots = Array.from(document.querySelectorAll('.roster-dot'));
const petCounter = document.getElementById('petCounter');
const petPrevBtn = document.getElementById('petPrevBtn');
const petNextBtn = document.getElementById('petNextBtn');
let currentPetIdx = 0;

function updateCylinder(index) {
    const total = charSheets.length;
    if (!total) return;
    currentPetIdx = (index + total) % total;
    const prevIdx = (currentPetIdx - 1 + total) % total;
    const nextIdx = (currentPetIdx + 1) % total;

    charSheets.forEach((sheet, i) => {
        sheet.classList.remove('pos-center', 'pos-left', 'pos-right');
        if (i === currentPetIdx) sheet.classList.add('pos-center');
        else if (i === prevIdx) sheet.classList.add('pos-left');
        else if (i === nextIdx) sheet.classList.add('pos-right');
    });

    rosterDots.forEach((dot, i) => dot.classList.toggle('is-active', i === currentPetIdx));
    if (petCounter) petCounter.textContent = `[ PLAYER 0${currentPetIdx + 1} / 0${total} ]`;
}
updateCylinder(0);

if (petPrevBtn) petPrevBtn.addEventListener('click', () => updateCylinder(currentPetIdx - 1));
if (petNextBtn) petNextBtn.addEventListener('click', () => updateCylinder(currentPetIdx + 1));
rosterDots.forEach((dot) => dot.addEventListener('click', () => updateCylinder(Number(dot.dataset.petIndex))));

const cylinderViewport = document.getElementById('cylinderViewport');
if (cylinderViewport) {
    let sx = 0, sy = 0, tracking = false;
    cylinderViewport.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; tracking = true; }, { passive: true });
    cylinderViewport.addEventListener('pointerup', (e) => {
        if (!tracking) return;
        tracking = false;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
            updateCylinder(dx < 0 ? currentPetIdx + 1 : currentPetIdx - 1);
        }
    }, { passive: true });
}

// 8. Escaneo multicolor al bajar por la web
const revealItems = document.querySelectorAll('.reveal-item');
if ('IntersectionObserver' in window) {
    const isMobile = window.innerWidth <= 768;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, idx) => {
            if (entry.isIntersecting) {
                const el = entry.target;
                setTimeout(() => {
                    el.classList.add('is-visible', 'is-scanning');
                    setTimeout(() => el.classList.remove('is-scanning'), 1000);
                }, isMobile ? idx * 35 : idx * 70);
                observer.unobserve(el);
            }
        });
    }, { threshold: isMobile ? 0.05 : 0.12 });
    revealItems.forEach((el) => observer.observe(el));
} else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
}

// 9. Formulario de contacto
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');
if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nombre = document.getElementById('nombre').value.trim();
        formFeedback.textContent = `[ TRANSMISIÓN PREPARADA PARA ${nombre.toUpperCase() || 'OPERADOR'} ]`;
        formFeedback.style.color = '#7B4BB1';
        formFeedback.style.fontWeight = '700';
        contactForm.reset();
    });
}

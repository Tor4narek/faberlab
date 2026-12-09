document.documentElement.classList.add('js');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const confetti = window.JSConfetti && !reducedMotion.matches ? new window.JSConfetti() : null;

document.querySelectorAll('.button').forEach(button => {
    button.addEventListener('click', () => {
        if (button.disabled) return;
        confetti?.addConfetti({
            confettiColors: ['#a0db0d', '#e2074c', '#ffad2a'],
            confettiRadius: 3,
            confettiNumber: 28
        });
    });
});

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                currentObserver.unobserve(entry.target);
            }
        });
    }, {threshold: 0.12});
    revealItems.forEach(item => observer.observe(item));
} else revealItems.forEach(item => item.classList.add('is-visible'));
const cursor = document.querySelector('.case-cursor');
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.case:not(.case-cta) .case-cover').forEach(cover => {
        cover.addEventListener('pointerenter', event => {
            cursor.style.left = `${event.clientX}px`;
            cursor.style.top = `${event.clientY}px`;
            cursor.classList.add('visible');
        });
        cover.addEventListener('pointermove', event => {
            cursor.style.left = `${event.clientX}px`;
            cursor.style.top = `${event.clientY}px`;
        });
        cover.addEventListener('pointerleave', () => cursor.classList.remove('visible'));
    });
    window.addEventListener('blur', () => cursor.classList.remove('visible'));
}

const projectField = document.querySelector('textarea[name="message"]');
const projectExamples = [
    'Мы хотим CRM-систему для школы',
    'Мне нужна админ-панель для интернет-магазина',
    'Нужно автоматизировать обработку заявок',
    'Хотим внедрить ИИ-ассистента для команды'
];

if (projectField) {
    let placeholderTimer;
    let exampleIndex = 0;
    let characterIndex = 0;
    let isDeleting = false;

    const stopPlaceholderAnimation = () => clearTimeout(placeholderTimer);
    const animatePlaceholder = () => {
        if (reducedMotion.matches || projectField.value || document.activeElement === projectField) return;

        const phrase = projectExamples[exampleIndex];
        characterIndex += isDeleting ? -1 : 1;
        projectField.placeholder = phrase.slice(0, characterIndex);

        let delay = isDeleting ? 26 : 48;
        if (!isDeleting && characterIndex === phrase.length) {
            isDeleting = true;
            delay = 1500;
        } else if (isDeleting && characterIndex === 0) {
            isDeleting = false;
            exampleIndex = (exampleIndex + 1) % projectExamples.length;
            delay = 360;
        }

        placeholderTimer = setTimeout(animatePlaceholder, delay);
    };

    if (reducedMotion.matches) projectField.placeholder = projectExamples[0];
    else {
        projectField.placeholder = '';
        animatePlaceholder();
    }

    projectField.addEventListener('focus', stopPlaceholderAnimation);
    projectField.addEventListener('input', () => {
        stopPlaceholderAnimation();
        if (!projectField.value && document.activeElement !== projectField) animatePlaceholder();
    });
    projectField.addEventListener('blur', () => {
        if (!projectField.value && !reducedMotion.matches) {
            stopPlaceholderAnimation();
            placeholderTimer = setTimeout(animatePlaceholder, 400);
        }
    });
}

const form = document.querySelector('#contact-form');
const copyrightYears = document.querySelector('[data-copyright-years]');
const copyrightStartYear = 2025;
const currentYear = new Date().getFullYear();

if (copyrightYears) {
    copyrightYears.textContent = currentYear > copyrightStartYear
        ? `${copyrightStartYear}–${currentYear}`
        : `${copyrightStartYear}`;
}

if (form) {
    const contact = form.closest('.contact');
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button[type="submit"]');
    const buttonLabel = button.querySelector('.button-label');
    const topic = form.querySelector('#contact-topic');
    const auditTopic = 'Бесплатный аудит';
    const controls = form.querySelectorAll('input, textarea, select, button');

    document.querySelectorAll('[data-contact-topic="audit"]').forEach(link => {
        link.addEventListener('click', () => {
            if (topic) topic.value = auditTopic;
        });
    });
    const setControlsDisabled = disabled => controls.forEach(control => {
        control.disabled = disabled;
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const endpoint = form.dataset.endpoint.trim();
        if (!endpoint) {
            status.textContent = 'Форма пока подключается. Напишите нам на faberlab@inbox.ru.';
            return;
        }

        const data = Object.fromEntries(new FormData(form));
        data._subject = data.topic === auditTopic
            ? 'Бесплатный аудит — заявка с сайта FaberLab'
            : 'Новая заявка с сайта FaberLab';
        data._template = 'table';
        contact.classList.remove('is-success');
        contact.classList.add('is-loading');
        contact.setAttribute('aria-busy', 'true');
        setControlsDisabled(true);
        buttonLabel.textContent = 'Отправляем…';
        status.textContent = 'Отправляем заявку…';

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
                body: JSON.stringify(data)
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || result.success === false || result.success === 'false') throw new Error('Request failed');

            if (typeof ym === 'function') ym(114882612, 'reachGoal', 'lead_sent');
            form.reset();
            contact.classList.remove('is-loading');
            contact.classList.add('is-success');
            contact.setAttribute('aria-busy', 'false');
            status.textContent = 'Спасибо! Заявка отправлена. Скоро мы свяжемся с вами.';
            confetti?.addConfetti({
                confettiColors: ['#a0db0d', '#e2074c', '#fffefe'],
                confettiRadius: 5,
                confettiNumber: 160
            });
        } catch {
            contact.classList.remove('is-loading');
            contact.setAttribute('aria-busy', 'false');
            setControlsDisabled(false);
            buttonLabel.textContent = 'Попробовать ещё раз';
            status.textContent = 'Не получилось отправить заявку. Попробуйте ещё раз или напишите на faberlab@inbox.ru.';
        }
    });
}


// The hero stickers react to the speed of the mouse entering them.
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let lastPointer = null;
    let speed = {x: 0, y: 0};
    window.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        if (lastPointer) {
            const dt = Math.max(1, event.timeStamp - lastPointer.time);
            speed = {x: (event.clientX - lastPointer.x) / dt, y: (event.clientY - lastPointer.y) / dt};
        }
        lastPointer = {x: event.clientX, y: event.clientY, time: event.timeStamp};
    }, {passive: true});
    document.querySelectorAll('.hero-stickers .sticker').forEach(sticker => {
        let animation;
        sticker.addEventListener('pointerenter', event => {
            if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
            const fresh = lastPointer && event.timeStamp - lastPointer.time < 100;
            const clamp = (n, max) => Math.max(-max, Math.min(max, n));
            const vx = fresh ? speed.x : 0, vy = fresh ? speed.y : 0;
            const x = clamp(vx * 14, 18), y = clamp(vy * 14, 18), tilt = clamp(vx * 10, 12);
            const stretch = Math.min(Math.hypot(vx, vy) * .04, .1);
            if (animation) animation.cancel();
            const base = getComputedStyle(sticker).transform;
            const pose = (factor, scale) => `${base === 'none' ? '' : base} translate(${x * factor}px, ${y * factor}px) rotate(${tilt * factor}deg) scale(${scale})`;
            animation = sticker.animate([{transform:pose(0,1),offset:0},{transform:pose(1,1+stretch),offset:.18},{transform:pose(-.42,1-stretch*.35),offset:.42},{transform:pose(.18,1+stretch*.12),offset:.65},{transform:pose(0,1),offset:1}], {duration:700,easing:'ease-out'});
        });
        reducedMotion.addEventListener('change', () => {if (reducedMotion.matches && animation) animation.cancel()});
    });
    window.addEventListener('blur', () => {lastPointer = null; speed = {x:0,y:0}});
}

// Reveal the desktop cloud one sticker at a time; retain the production mobile marquee.
if (!reducedMotion.matches && 'animate' in Element.prototype) {
    if (window.matchMedia('(min-width: 701px)').matches) {
        const stickers = [...document.querySelectorAll('.hero-stickers-set:not(.hero-stickers-set-copy) .hero-sticker')]
            .filter(sticker => getComputedStyle(sticker).display !== 'none');
        stickers.forEach((sticker, index) => {
            const drift = index % 2 ? 12 : -12;
            const arrival = sticker.animate([
                {opacity: 0, translate: `${drift}px -85px`, offset: 0},
                {opacity: 1, translate: '0px 9px', offset: .65},
                {opacity: 1, translate: '0px -5px', offset: .82},
                {opacity: 1, translate: '0px 0px', offset: 1}
            ], {duration: 850, delay: 250 + index * 90, easing: 'cubic-bezier(.22,.7,.25,1)', fill: 'backwards'});
            reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) arrival.cancel(); }, {once: true});
        });
    } else {
        const track = document.querySelector('.hero-stickers');
        if (track) track.animate([{opacity: 0}, {opacity: 1}], {duration: 700, delay: 350, fill: 'backwards'});
    }
}

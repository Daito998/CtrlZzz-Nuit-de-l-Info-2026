(() => {
    const TOAST_IMAGES = [
        '../ImageToast/AlixFond.png',
        '../ImageToast/ChochoFond.png',
        '../ImageToast/ClementFond.png',
        '../ImageToast/LaurineFond.png',
        '../ImageToast/MathysFond.png',
        '../ImageToast/PL-Fond.png',
        '../ImageToast/RachelFond.png',
        '../ImageToast/UlysseFond.png',
        '../ImageToast/VincentFond.png'
    ];

    const GRAVITY = 0.6;        // accélération vers le bas (px par frame²)
    const BOUNCE = 0.45;        // perte d'énergie au rebond
    const FRICTION = 0.985;     // ralentissement horizontal
    const LAUNCH_SPEED = 18;    // vitesse verticale initiale
    const LIFETIME = 6000;      // durée max avant suppression (ms)

    const toaster = document.getElementById('toaster');
    const slot = document.getElementById('slot');

    TOAST_IMAGES.forEach((src) => { new Image().src = src; });

    const randomImage = () =>
        TOAST_IMAGES[Math.floor(Math.random() * TOAST_IMAGES.length)];

    const launchToast = () => {
        const img = document.createElement('img');
        img.className = 'toast';
        img.src = randomImage();
        img.alt = '';
        img.draggable = false;
        slot.appendChild(img);

        // État physique
        let x = 0;
        let y = 0;
        let vx = (Math.random() * 2 - 1) * 4;   // poussée gauche/droite aléatoire
        let vy = -LAUNCH_SPEED;
        const spawnTime = performance.now();

        const floorY = () => {
            // Sol = bas du toaster, en pixels relatifs au slot
            return toaster.clientHeight * 0.69 - slot.getBoundingClientRect().top + toaster.getBoundingClientRect().top;
        };

        const step = (now) => {
            vy += GRAVITY;
            vx *= FRICTION;
            x += vx;
            y += vy;

            const ground = floorY();
            if (y > ground) {
                y = ground;
                vy = -vy * BOUNCE;
                vx *= 0.8;
                if (Math.abs(vy) < 1.5) vy = 0;
            }

            img.style.transform = `translate(calc(-50% + ${x}px), ${y}px)`;

            const finished = now - spawnTime > LIFETIME || (vy === 0 && Math.abs(vx) < 0.1);
            if (!finished) {
                requestAnimationFrame(step);
            } else {
                img.remove();
            }
        };

        requestAnimationFrame(step);
    };

    toaster.addEventListener('click', launchToast);
})();
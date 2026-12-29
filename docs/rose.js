
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// =====================================
// НАСТРОЙКА СЦЕНЫ
// =====================================

const container = document.getElementById('rose-container');

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
);

camera.position.set(0, 0, 8);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.setSize(
    container.clientWidth,
    container.clientHeight
);

container.appendChild(renderer.domElement);

// =====================================
// СОЗДАНИЕ РОЗЫ
// =====================================

const rose = new THREE.Group();

scene.add(rose);

function createPetal(layer, index, total) {

    const positions = [];
    const colors = [];

    const count = 1800;

    const angle = (index / total) * Math.PI * 2;

    for (let i = 0; i < count; i++) {

        const u = Math.random();
        const v = Math.random();

        const width = Math.sin(Math.PI * u);
        const length = 0.55 + layer * 0.12;

        const x = (u - 0.5) * length;
        const y = v * 1.15;

        const spread = width * (0.35 + layer * 0.035);

        const z = Math.sin(u * Math.PI) * 0.35;

        const px =
            spread * Math.cos(angle) +
            x * Math.cos(angle + Math.PI / 2);

        const pz =
            spread * Math.sin(angle) +
            x * Math.sin(angle + Math.PI / 2);

        const py = y - layer * 0.12 + z;

        positions.push(px, py, pz);

        const brightness = 0.55 + Math.random() * 0.45;

        colors.push(
            0.85 * brightness,
            0.025 * brightness,
            0.12 * brightness
        );
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3)
    );

    geometry.setAttribute(
        'color',
        new THREE.Float32BufferAttribute(colors, 3)
    );

    const material = new THREE.PointsMaterial({
        size: 0.025,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    return new THREE.Points(geometry, material);
}

// Собираем слои розы

for (let layer = 0; layer < 5; layer++) {

    const petals = 8 + layer * 3;

    for (let i = 0; i < petals; i++) {

        const petal = createPetal(
            layer,
            i,
            petals
        );

        petal.position.y = -0.5 + layer * 0.13;

        rose.add(petal);
    }
}

// =====================================
// СВЕТЯЩИЕСЯ ЧАСТИЦЫ
// =====================================

const dustGeometry = new THREE.BufferGeometry();

const dustPositions = [];

for (let i = 0; i < 1600; i++) {

    dustPositions.push(
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 3
    );
}

dustGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(dustPositions, 3)
);

const dust = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({
        color: 0xff244d,
        size: 0.018,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending
    })
);

scene.add(dust);

// =====================================
// АНИМАЦИЯ
// =====================================

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    rose.rotation.y = Math.sin(time * 0.3) * 0.18;

    rose.rotation.z = Math.sin(time * 0.2) * 0.035;

    const pulse = 1 + Math.sin(time * 1.5) * 0.025;

    rose.scale.set(pulse, pulse, pulse);

    dust.rotation.y = time * 0.025;

    renderer.render(scene, camera);
}

animate();

// =====================================
// АДАПТАЦИЯ ПОД ЭКРАН
// =====================================

window.addEventListener('resize', () => {

    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

});

// =====================================
// ПАДАЮЩИЕ ЛЕПЕСТКИ
// =====================================

const petalsContainer = document.getElementById('petals');

for (let i = 0; i < 18; i++) {

    const petal = document.createElement('div');

    petal.className = 'petal';

    petal.style.left = Math.random() * 100 + '%';

    petal.style.animationDuration =
        (5 + Math.random() * 8) + 's';

    petal.style.animationDelay =
        (-Math.random() * 12) + 's';

    petalsContainer.appendChild(petal);
}

// =====================================
// ФОНОВАЯ МУЗЫКА
// =====================================

const music = document.getElementById('background-music');

const musicButton = document.getElementById('music-toggle');

// Начало песни: 2 минуты 20 секунд
const START_TIME = 140;

// Громкость
music.volume = 0.35;

// Состояние музыки
let musicPlaying = false;
let hasStartedOnce = false;
let starting = false;

// Подготовка начала воспроизведения
async function prepareMusic() {

    if (music.readyState < 1) {

        await new Promise((resolve, reject) => {

            music.addEventListener(
                'loadedmetadata',
                resolve,
                { once: true }
            );

            music.addEventListener(
                'error',
                reject,
                { once: true }
            );

        });
    }

    if (!hasStartedOnce) {

        if (music.duration <= START_TIME) {
            throw new Error('Аудиофайл короче 2:20');
        }

        music.currentTime = START_TIME;

        hasStartedOnce = true;
    }
}

// Обновление кнопки
function updateMusicButton() {

    if (musicPlaying) {

        musicButton.classList.add('active');

        musicButton.textContent = '♫';

        musicButton.setAttribute(
            'aria-label',
            'Выключить музыку'
        );

    } else {

        musicButton.classList.remove('active');

        musicButton.textContent = '♫';

        musicButton.setAttribute(
            'aria-label',
            'Включить музыку'
        );
    }
}

// Запуск музыки
async function startMusic() {

    if (musicPlaying || starting) return;

    starting = true;

    try {

        await prepareMusic();

        await music.play();

        musicPlaying = true;

        updateMusicButton();

        console.log('Музыка запущена с 2:20');

    } catch (error) {

        console.log(
            'Автоматическое воспроизведение недоступно:',
            error
        );

    } finally {

        starting = false;

    }
}

// Остановка музыки
function stopMusic() {

    music.pause();

    musicPlaying = false;

    updateMusicButton();
}

// Попытка запуска при открытии приложения
window.addEventListener('load', () => {

    startMusic();

});

// Запуск после первого касания экрана.
// Нажатие самой музыкальной кнопки обрабатывается отдельно.
document.addEventListener('pointerdown', (event) => {

    if (event.target.closest('#music-toggle')) return;

    startMusic();

}, { once: true });

// Управление музыкой кнопкой
musicButton.addEventListener('click', async (event) => {

    event.stopPropagation();

    if (musicPlaying) {

        stopMusic();

    } else {

        await startMusic();

    }

});

// Повторяем песню с 2:20 после окончания
music.addEventListener('ended', async () => {

    hasStartedOnce = false;

    await startMusic();

});

// Обработка ошибок аудио
music.addEventListener('error', () => {

    console.error(
        'Ошибка загрузки music.mp3',
        music.error
    );

});

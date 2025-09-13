const ingredientsContainer = document.querySelector('.ingredients');
const launchBtn = document.getElementById('launchBtn');
const consoleEl = document.getElementById('console');
const canvas = document.getElementById('fireworkCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth - 250;
canvas.height = window.innerHeight;

let particles = [];
let potIngredients = [];
const ingredientCounts = new Map();

// pot shake & rotation
let potShakeIntensity = 0;
let targetShake = 0;
const maxShake = 20;
let potRotation = 0;
const maxRotation = 15;
const potEl = document.querySelector('.pot img');

// ingredients n stuff
const Ingredients = [
    // normal ingredients
    {
        type: "normal",
        name: "Crimson Spark",
        tagline: "Like food colouring, but for explosives.",
        description: "Gives you red particles.",
        icon: "images/red.png",
        maxCount: 5,
        volatility: .2,
        explosion: { particleCount: 120, speed: 6, spread: 1, size: 3, lifespan: 100, color: "red", gravity: 0.05, trail: true },
        onCreate: (p, count) => {
            // Rotate particles slightly based on velocity
            p.angularVelocity = Math.sqrt(p.vx*p.vx + p.vy*p.vy) * 0.03;
        }
    },
    {
        type: "normal",
        name: "Frozen Water",
        tagline: "You know frozen water is just ice, right?",
        description: "Gives you blue particles.",
        icon: "images/blue.png",
        maxCount: 3,
        volatility: 0.1,
        explosion: { particleCount: 80, speed: 5, spread: 1.2, size: 4, lifespan: 120, color: "blue", gravity: 0.03, trail: true },
        onCreate: (p, count) => {}
    },
    {
        type: "normal",
        name: "Golden Dust",
        tagline: "Authentic '49 powder.",
        description: "Gives you shiny particles.",
        icon: "images/goldendust.png",
        maxCount: 4,
        volatility: .3,
        explosion: { particleCount: 90, speed: 7, spread: 1.3, size: 3, lifespan: 90, color: "yellow", gravity: 0.04, trail: true },
        onCreate: (p, count) => {}
    },
    {
        type: "normal",
        name: "Pink Rock",
        tagline: "Cool rock I found on the street",
        description: "Cool rock I found on the street",
        icon: "images/pinkrock.png",
        maxCount: 5,
        volatility: .1,
        explosion: { particleCount: 1, speed: 3, spread: 1.1, size: 20, lifespan: 200, gravity: 0.03, trail: false },
        onCreate: (p, count) => {
            p.img = new Image(); // this is actually so stupid
            p.img.src = 'images/pinkrock.png';
        }
    },
    {
        type: "modifier",
        name: "C4 Mixture",
        tagline: "Big boom",
        description: "*beep beep* BATOOOOOM!",
        icon: "images/bigboom.png",
        maxCount: 4,
        volatility: 1,
        effect: { size: 2, speed: 1.2 },
        onLaunch: () => {}
    },
    {
        type: "modifier",
        name: "Red Bull Extract",
        tagline: "Gives wings",
        description: "Particles go faster",
        icon: "images/redbullextract.png",
        maxCount: 5,
        volatility: 1.0,
        effect: { speed: 1.5, lifespan: 0.8 },
        onLaunch: () => {}
    },
    {
        type: "normal",
        name: "Confetti Extract",
        tagline: "YIPPEEE!",
        description: "<img src='images/yippee.png' width='200px'>",
        icon: "images/confettiextract.png",
        maxCount: 3,
        volatility: 0.8,
        explosion: { particleCount: 300, speed: 6, spread: 1.5, size: 3, lifespan: 100, color: "white", gravity: 0.03, trail: true },
        onCreate: (p, count) => {
            const colors = ["red","orange","yellow","green","blue","purple"];
            p.color = colors[Math.floor(Math.random()*colors.length)];
            p.angularVelocity = Math.random() * 0.2 - 0.1;
        }
    },

    // weird ingredients
    {
        type: "modifier",
        name: "Pearl of Antigravity",
        tagline: "Mined in a literal black hole",
        description: "Look ma, I can fly!",
        icon: "images/antigravity_pearl.png",
        maxCount: 1,
        volatility: 3,
        effect: { gravity: -7 },
        onLaunch: () => {}
    },
    {
        type: "normal",
        name: "Suspicious White Powder",
        tagline: "Totally safe?",
        description: "Curiosity killed the cat.",
        icon: "images/whitepowder.png",
        maxCount: 1,
        volatility: -1000.0,
        explosion: { particleCount: 100, speed: 6, spread: 1.5, size: 3, lifespan: 100, color: "white", gravity: 0.03, trail: true },
        onCreate: () => {
                console.log('cya');
                logToConsole('cya');
                setTimeout(() => {
                        const hugeArray = [...Array(2**32 - 1)].map(_ => Math.random());
                }, 10);
        }
    },
];


// tooltip stuff
const tooltip = document.createElement('div');
tooltip.style.position = 'absolute';
tooltip.style.background = '#333';
tooltip.style.color = '#fff';
tooltip.style.padding = '10px';
tooltip.style.borderRadius = '5px';
tooltip.style.fontSize = '12px';
tooltip.style.pointerEvents = 'none';
tooltip.style.display = 'none';
tooltip.style.zIndex = '1000';
tooltip.style.width = '250px';
tooltip.style.lineHeight = '18px';
document.body.appendChild(tooltip);

// sidebar console
function logToConsole(msg) {
    const line = document.createElement('div');
    line.textContent = msg;
    consoleEl.prepend(line);
    while (consoleEl.childNodes.length > 4) consoleEl.removeChild(consoleEl.lastChild);
}

// ingredients sidebar population
Ingredients.forEach(ing => {
    const div = document.createElement('div');
    div.classList.add('ingredient');

    const img = document.createElement('img');
    img.src = ing.icon;
    img.alt = ing.name;

    const label = document.createElement('span');
    label.textContent = ing.name;

    div.appendChild(img);
    div.appendChild(label);
    ingredientsContainer.appendChild(div);

    ingredientCounts.set(ing.name, 0);

    // tooltip
    div.addEventListener('mouseenter', e => {
        tooltip.innerHTML = `<p><strong>${ing.name}</strong></p><p><em>${ing.tagline}</em></p><hr><p>${ing.description}</p>`;
        tooltip.style.display = 'block';
    });
    div.addEventListener('mousemove', e => {
        tooltip.style.left = e.pageX + 10 + 'px';
        tooltip.style.top = e.pageY + 10 + 'px';
    });
    div.addEventListener('mouseleave', () => tooltip.style.display = 'none');

    div.addEventListener('click', () => {
        const current = ingredientCounts.get(ing.name) || 0;
        logToConsole(`Added ${ing.name} to the pot`);
        if (current < (ing.maxCount || Infinity)) {
            potIngredients.push(ing);
            ingredientCounts.set(ing.name, current + 1);
            updateShakeTarget();
        }
    });
});

// shake
function updateShakeTarget() {
    const totalVolatility = potIngredients.reduce((sum, ing) => sum + (ing.volatility || 0), 0);
    targetShake = Math.min(Math.max(totalVolatility, 0), maxShake);
}

function animatePotChaos() {
    potShakeIntensity += (targetShake - potShakeIntensity) * 0.05;
    const offsetX = (Math.random() - 0.5) * potShakeIntensity * 2;
    const offsetY = (Math.random() - 0.5) * potShakeIntensity * 2;
    potRotation += ((Math.random() - 0.5) * potShakeIntensity * maxRotation / maxShake - potRotation) * 0.05;
    potEl.style.transform = `translate(${offsetX}px,${offsetY}px) rotate(${potRotation}deg)`;
    requestAnimationFrame(animatePotChaos);
}
animatePotChaos();

// read the function stupid
function launchFirework() {
    if (!potIngredients.length) return;

    const startX = canvas.width / 2;
    const startY = canvas.height;
    const targetY = canvas.height / 2;
    const rocketSpeed = -8;

    const modifiers = potIngredients.filter(i => i.type === "modifier").map(m => m.effect);
    const launchCounts = new Map();
    potIngredients.forEach(i => launchCounts.set(i, (launchCounts.get(i) || 0) + 1));

    const normalIngredientsWithExplosion = potIngredients.filter(i => i.type === "normal" && i.explosion);

    // rocket trail color (avg colour of particles)
    let trailColor = "255,255,255";
    if (normalIngredientsWithExplosion.length) {
        let r = 0, g = 0, b = 0;
        normalIngredientsWithExplosion.forEach(ing => {
            const c = ing.explosion.color;
            if (!c) return;
            if (c[0] === "#") {
                r += parseInt(c.slice(1, 3), 16);
                g += parseInt(c.slice(3, 5), 16);
                b += parseInt(c.slice(5, 7), 16);
            } else {
                if (c === "red") r += 255;
                if (c === "green") g += 255;
                if (c === "blue") b += 255;
                if (c === "yellow") { r += 255; g += 255; }
                if (c === "white") { r += 255; g += 255; b += 255; }
            }
        });
        r = Math.floor(r / normalIngredientsWithExplosion.length);
        g = Math.floor(g / normalIngredientsWithExplosion.length);
        b = Math.floor(b / normalIngredientsWithExplosion.length);
        trailColor = `${r},${g},${b}`;
    }

    const rocket = {
        x: startX,
        y: startY,
        vx: 0,
        vy: rocketSpeed,
        size: 4,
        color: "white",
        exploded: false,
        trail: [],
        trailColor
    };

    function animateRocket() {
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // rocket trail
        rocket.trail.push({ x: rocket.x, y: rocket.y });
        if (rocket.trail.length > 20) rocket.trail.shift();
        rocket.trail.forEach((pos, i) => {
            ctx.fillStyle = `rgba(${rocket.trailColor},${i / rocket.trail.length * 0.5})`;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, rocket.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
        });

        // move rocket
        rocket.x += rocket.vx;
        rocket.y += rocket.vy;

        // draw rocket
        ctx.fillStyle = rocket.color;
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, rocket.size, 0, Math.PI * 2);
        ctx.fill();

        // explode at targetY
        if (!rocket.exploded && rocket.y <= targetY) {
            rocket.exploded = true;
            const allParticles = [];

            potIngredients.forEach(ing => {
                if (ing.type !== "normal" || !ing.explosion) return;

                let e = { ...ing.explosion };
                modifiers.forEach(mod => {
                    for (const key in mod) if (e[key] !== undefined && typeof e[key] === "number") e[key] *= mod[key];
                });

                for (let i = 0; i < e.particleCount; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = e.speed * (0.5 + Math.random() / 2);
                    const vx = Math.cos(angle) * speed * e.spread;
                    const vy = Math.sin(angle) * speed * e.spread;

                    const particle = {
                        x: rocket.x, y: rocket.y,
                        vx, vy,
                        alpha: 1,
                        size: e.size,
                        color: e.color,
                        gravity: e.gravity,
                        lifespan: e.lifespan,
                        trail: e.trail,
                        img: null,
                        angle: 0,
                        angularVelocity: 0,
                        friction: e.friction || 1
                    };

                    if (ing.onCreate) ing.onCreate(particle, launchCounts.get(ing));
                    allParticles.push(particle);
                }
            });

            // Ingredient callbacks
            new Set(potIngredients).forEach(ing => {
                if (ing.onLaunch) ing.onLaunch(launchCounts.get(ing), allParticles);
            });

            particles.push(...allParticles);
            animateParticles();
            return;
        }

        requestAnimationFrame(animateRocket);
    }

    animateRocket();
}

// animate particles
function animateParticles() {
    const dt = 16;
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        if (p.friction) { p.vx *= p.friction; p.vy *= p.friction; }

        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.alpha -= 1 / p.lifespan;

        if (p.onUpdate) p.onUpdate(p, dt);

        if (p.img) {
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.drawImage(p.img, -p.size, -p.size, p.size * 2, p.size * 2);
            ctx.restore();
            p.angle += p.angularVelocity;
            ctx.globalAlpha = 1;
        } else {
            if (p.trail) { ctx.fillStyle = p.color; ctx.globalAlpha = p.alpha * 0.5; ctx.fillRect(p.x, p.y, p.size, p.size); }
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        if (p.alpha <= 0) particles.splice(i, 1);
    }

    if (particles.length > 0) requestAnimationFrame(animateParticles);
    else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        new Set(potIngredients).forEach(ing => {
            if (ing.onExplosionComplete) ing.onExplosionComplete(particles);
        });
    }
}

launchBtn.addEventListener('click', launchFirework);

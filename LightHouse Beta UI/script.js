let history = []; 
const MAX_POINTS = 40; 
let dummyHistories = new Map();

// --- Gestione Navigazione Fluida ---
function navigateTo(url) {
    const overlay = document.getElementById('pageTransition');
    if (overlay) {
        overlay.classList.add('active');
        overlay.classList.remove('hidden');
    }
    setTimeout(() => {
        window.location.href = url;
    }, 400);
}

window.addEventListener('DOMContentLoaded', () => {
    const overlay = document.getElementById('pageTransition');
    if (overlay) {
        setTimeout(() => {
            overlay.classList.add('hidden');
        }, 300); // Un po' più di respiro per la luce
    }
});

function toggleDetails(element) {
    let card = element;
    while(card && !card.classList.contains('card')) {
        card = card.parentElement;
    }
    if (!card) return;
    
    const overlay = card.querySelector('.details-overlay');
    const iconContainer = card.querySelector('.menu-dots-container');
    if(overlay) overlay.classList.toggle('active');
    if(iconContainer) iconContainer.classList.toggle('menu-active');
}

function toggleWifi(element) {
    let card = element;
    while(card && !card.classList.contains('card')) {
        card = card.parentElement;
    }
    if (!card) return;
    
    const p = card.querySelector('.wifi-panel');
    if (p) p.style.display = (p.style.display === 'flex') ? 'none' : 'flex';
}

function toggleWifiMain() {
    const panels = document.querySelectorAll('.wifi-panel');
    let anyHidden = false;
    panels.forEach(p => { if (p.style.display !== 'flex') anyHidden = true; });
    
    panels.forEach(p => {
        p.style.display = anyHidden ? 'flex' : 'none';
    });
}

function rebootCard(element) {
    let card = element;
    while(card && !card.classList.contains('card')) {
        card = card.parentElement;
    }
    if (!card) return;

    const name = card.querySelector('h2') ? card.querySelector('h2').innerText : 'Dispositivo';
    if(confirm(`Sei sicuro di voler riavviare "${name}"?`)) {
        toggleDetails(element); 
        
        const wrapper = card.parentElement;
        if (wrapper && wrapper.classList.contains('card-wrapper')) {
            wrapper.classList.add('rebooting');
        } else {
            card.style.filter = 'grayscale(1) blur(2px)';
            card.style.pointerEvents = 'none';
        }
        
        if (card.id === 'main-card') {
            fetch('/api/reboot', { method: 'POST' }).catch(e => console.log(e));
        }

        setTimeout(() => {
            if (wrapper && wrapper.classList.contains('card-wrapper')) {
                wrapper.classList.remove('rebooting');
            } else {
                card.style.filter = 'none';
                card.style.pointerEvents = 'auto';
            }
            alert(`${name} riavviato.`);
        }, 3000);
    }
}

function rebootAll() {
    if(confirm("Sei sicuro di voler riavviare TUTTI i dispositivi?")) {
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            const overlay = card.querySelector('.details-overlay');
            const iconContainer = card.querySelector('.menu-dots-container');
            if(overlay) overlay.classList.remove('active');
            if(iconContainer) iconContainer.classList.remove('menu-active');
            
            const wrapper = card.parentElement;
            if (wrapper && wrapper.classList.contains('card-wrapper')) {
                wrapper.classList.add('rebooting');
            } else {
                card.style.filter = 'grayscale(1) blur(2px)';
                card.style.pointerEvents = 'none';
            }
            
            if (card.id === 'main-card') {
                fetch('/api/reboot', { method: 'POST' }).catch(e => console.log(e));
            }

            setTimeout(() => {
                if (wrapper && wrapper.classList.contains('card-wrapper')) {
                    wrapper.classList.remove('rebooting');
                } else {
                    card.style.filter = 'none';
                    card.style.pointerEvents = 'auto';
                }
            }, 3000 + Math.random() * 2000); 
        });
        setTimeout(() => alert("Tutti i dispositivi riavviati."), 5500);
    }
}

function saveWifi(element) {
    let card = element;
    while(card && !card.classList.contains('card')) {
        card = card.parentElement;
    }
    if (!card) return;

    const inputs = card.querySelectorAll('.wifi-input');
    const ssid = inputs[0] ? inputs[0].value : '';
    const pass = inputs[1] ? inputs[1].value : '';

    if(!ssid) {
        alert("Inserire un SSID valido");
        return;
    }

    element.innerText = "CONNESSIONE...";
    
    if (card.id === 'main-card') {
        fetch('/api/update-wifi?ssid='+encodeURIComponent(ssid)+'&pass='+encodeURIComponent(pass), {method:'POST'})
        .catch(e => console.log(e));
    }

    setTimeout(() => {
        element.innerText = "SALVATO!";
        setTimeout(() => {
            toggleWifi(element);
            element.innerText = "SALVA E CONNETTI";
        }, 1500);
    }, 2000);
}

// --- Funzioni API Card Principale ---

function fetchStatus() {
    fetch('/api/status').then(r => r.json()).then(data => {
        updateUI(data);
        addPoint(data.relay);
    }).catch(e => {
        const toggle = document.getElementById('relay-toggle');
        if(toggle) addPoint(toggle.checked ? 1 : 0);
    });
}

function updateUI(data) {
    const led = document.getElementById('led-indicator');
    const text = document.getElementById('led-text');
    const toggle = document.getElementById('relay-toggle');
    
    if(led) led.className = data.ldr == 0 ? "led led-on" : "led";
    if(text) text.innerText = data.ldr == 0 ? "LUCE" : "BUIO";
    
    if(data.isTemp == 0 && toggle) toggle.checked = (data.relay == 1);
    
    const modeSelect = document.getElementById('mode-select');
    if(modeSelect) modeSelect.value = data.isTemp;
}

function addPoint(val) {
    const ora = new Date();
    const timeStr = ora.getHours().toString().padStart(2, '0') + ":" + 
                    ora.getMinutes().toString().padStart(2, '0') + ":" + 
                    ora.getSeconds().toString().padStart(2, '0');
    
    history.push({ v: val, t: timeStr });
    if(history.length > MAX_POINTS) history.shift();
    
    const container = document.getElementById('chart');
    if(container) renderGenericChart(container, history);
}

function renderGenericChart(container, dataPoints) {
    container.innerHTML = '';
    
    dataPoints.forEach((point, i) => {
        const barWrap = document.createElement('div');
        barWrap.style.cssText = `
            position: absolute; bottom: 0; left: ${(i * (100 / MAX_POINTS))}%; 
            width: ${(100 / MAX_POINTS)}%; height: 100%;
            display: flex; flex-direction: column; justify-content: flex-end; align-items: center;
        `;

        const bar = document.createElement('div');
        bar.style.cssText = `
            width: 55%; height: ${point.v ? '75%' : '8%'};
            background: ${point.v ? 'var(--theme-color)' : 'rgba(255,255,255,0.1)'};
            border-radius: 2px; transition: all 0.3s ease;
            box-shadow: ${point.v ? '0 0 12px var(--theme-color)' : 'none'};
            z-index: 2;
        `;
        
        barWrap.appendChild(bar);

        if (i % 10 === 0 || i === dataPoints.length - 1) {
            const tick = document.createElement('div');
            tick.style.cssText = `
                position: absolute; bottom: -8px; width: 1px; height: 8px;
                background: rgba(255,255,255,0.3);
            `;
            barWrap.appendChild(tick);

            const label = document.createElement('span');
            label.innerText = point.t;
            label.style.cssText = `
                font-size: 8px; color: #888; position: absolute; bottom: -28px;
                transform: rotate(-45deg); white-space: nowrap; font-weight: bold;
            `;
            barWrap.appendChild(label);
        }
        container.appendChild(barWrap);
    });
}

function toggleRelay() {
    const toggle = document.getElementById('relay-toggle');
    const mode = document.getElementById('mode-select') ? document.getElementById('mode-select').value : "0";
    const s = toggle ? (toggle.checked ? 1 : 0) : 0;

    addPoint(1); 

    fetch('/api/relay?state=' + s, { method: 'POST' }).catch(e => console.log(e));

    if(mode == "1") {
        setTimeout(() => { 
            if(toggle) toggle.checked = false; 
            addPoint(0); 
        }, 550);
    }
}

function setMode() {
    const ms = document.getElementById('mode-select');
    if(ms) fetch('/api/set-mode?temp=' + ms.value, { method: 'POST' }).catch(e => console.log(e));
}

// --- Funzioni DUMMY ---

function simulateDummies() {
    const dummyCards = document.querySelectorAll('.card-dummy');
    dummyCards.forEach((card, index) => {
        if (!dummyHistories.has(index)) dummyHistories.set(index, []);
        
        const toggle = card.querySelector('.dummy-toggle');
        const led = card.querySelector('.dummy-led');
        const text = card.querySelector('.dummy-led-text');
        
        if (toggle && Math.random() > 0.98) toggle.checked = !toggle.checked;
        if (led && Math.random() > 0.95) {
            const isOn = Math.random() > 0.5;
            led.className = isOn ? "led dummy-led led-on" : "led dummy-led";
            if (text) text.innerText = isOn ? "LUCE" : "BUIO";
        }

        const h = dummyHistories.get(index);
        const ora = new Date();
        const timeStr = ora.getHours().toString().padStart(2, '0') + ":" + 
                        ora.getMinutes().toString().padStart(2, '0') + ":" + 
                        ora.getSeconds().toString().padStart(2, '0');
        
        const val = (toggle && toggle.checked) ? 1 : 0;
        h.push({ v: val, t: timeStr });
        if (h.length > MAX_POINTS) h.shift();
        
        const chartContainer = card.querySelector('.chart-container');
        if (chartContainer) renderGenericChart(chartContainer, h);
    });
}

// --- Effetto 3D Tilt e Glow Wheel ---
function initGlowAndTilt() {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        // Crea il wrapper 3D
        const wrapper = document.createElement('div');
        wrapper.className = 'card-wrapper';
        card.parentNode.insertBefore(wrapper, card);
        
        // Crea l'elemento Glow
        const glow = document.createElement('div');
        glow.className = 'glow-wheel';
        
        // Inserisce glow e card nel wrapper
        wrapper.appendChild(glow);
        wrapper.appendChild(card);
        
        // Gestione movimento
        wrapper.addEventListener('mousemove', e => {
            if (wrapper.classList.contains('rebooting')) return;
            
            const rect = wrapper.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (centerY - y) / 50;
            const rotateY = (x - centerX) / 50;
            
            wrapper.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        wrapper.addEventListener('mouseleave', () => {
            wrapper.style.transform = `rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });
    });
}

setInterval(fetchStatus, 1000);
setInterval(simulateDummies, 1000);

window.onload = () => {
    fetchStatus();
    initGlowAndTilt();
    document.querySelectorAll('.card-dummy').forEach((_, i) => dummyHistories.set(i, []));
};

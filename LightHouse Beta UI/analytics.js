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
        }, 100);
    }
});

// --- Configurazione Iniziale Chart.js ---
Chart.defaults.color = 'rgba(255,255,255,0.6)';
Chart.defaults.font.family = "'Segoe UI', sans-serif";

// 1. Chart Consumo Energetico (Line)
const ctxConsumption = document.getElementById('consumptionChart').getContext('2d');
const consumptionChart = new Chart(ctxConsumption, {
    type: 'line',
    data: {
        labels: Array(20).fill(''),
        datasets: [{
            label: 'kW',
            data: Array(20).fill(0).map(() => 2 + Math.random()),
            borderColor: '#d35400',
            backgroundColor: 'rgba(211, 84, 0, 0.1)',
            fill: true,
            tension: 0.4,
            borderWidth: 2,
            pointRadius: 0
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: false, grid: { color: 'rgba(255,255,255,0.05)' } }, x: { display: false } }
    }
});

// 2. Chart Stato Salute (Gauge style via semi-doughnut)
const ctxHealth = document.getElementById('healthGauge').getContext('2d');
const healthChart = new Chart(ctxHealth, {
    type: 'doughnut',
    data: {
        labels: ['Salute', 'Rischio'],
        datasets: [{
            data: [94, 6],
            backgroundColor: ['#2ecc71', 'rgba(255,255,255,0.05)'],
            borderWidth: 0,
            circumference: 180,
            rotation: 270,
            cutout: '80%'
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } }
    }
});

// 3. Chart Analisi Risorse (Polar Area)
const ctxResources = document.getElementById('resourcePolarChart').getContext('2d');
const resourceChart = new Chart(ctxResources, {
    type: 'polarArea',
    data: {
        labels: ['Lab', 'Magazzino', 'Uffici', 'Produzione', 'Server'],
        datasets: [{
            data: [12, 19, 3, 17, 28],
            backgroundColor: [
                'rgba(211, 84, 0, 0.6)',
                'rgba(52, 152, 219, 0.6)',
                'rgba(46, 204, 113, 0.6)',
                'rgba(155, 89, 182, 0.6)',
                'rgba(241, 196, 15, 0.6)'
            ],
            borderWidth: 0
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { r: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { display: false } } }
    }
});

// 4. Chart Produzione (Mini Bar)
const ctxProd = document.getElementById('prodChartGrid').getContext('2d');
const prodChartGrid = new Chart(ctxProd, {
    type: 'bar',
    data: {
        labels: ['08', '09', '10', '11', '12', '13', '14', '15'],
        datasets: [{
            label: 'Output',
            data: [150, 180, 160, 210, 190, 200, 220, 180],
            backgroundColor: 'rgba(211, 84, 0, 0.5)',
            borderRadius: 5
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { display: false }, x: { grid: { display: false } } }
    }
});

// 5. Chart Anomalie (Bubble)
const ctxAnomalies = document.getElementById('anomalyBubbleChart').getContext('2d');
const anomalyChart = new Chart(ctxAnomalies, {
    type: 'bubble',
    data: {
        datasets: [{
            label: 'Anomalie',
            data: Array(8).fill(0).map(() => ({
                x: Math.random() * 100,
                y: Math.random() * 100,
                r: 5 + Math.random() * 15
            })),
            backgroundColor: 'rgba(231, 76, 60, 0.5)',
            borderColor: '#e74c3c'
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            x: { display: false, min: 0, max: 100 },
            y: { display: false, min: 0, max: 100 }
        }
    }
});

// 6. Chart Ambiente (Multi-Line)
const ctxEnv = document.getElementById('envChart').getContext('2d');
const envChart = new Chart(ctxEnv, {
    type: 'line',
    data: {
        labels: Array(20).fill(''),
        datasets: [
            { label: 'Temp', data: Array(20).fill(22), borderColor: '#d35400', borderWidth: 2, pointRadius: 0, tension: 0.3 },
            { label: 'Hum', data: Array(20).fill(45), borderColor: '#3498db', borderWidth: 2, pointRadius: 0, tension: 0.3 }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { display: false }, x: { display: false } }
    }
});

// --- Funzioni di Aggiornamento Real-Time ---
let totalProd = 1240;
let totalCost = 142.50;

function animateValue(id, start, end, duration, suffix = "") {
    const obj = document.getElementById(id);
    if (!obj) return;
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const val = (progress * (end - start) + start);
        obj.innerHTML = (suffix === " unità" ? Math.floor(val).toLocaleString() : val.toFixed(suffix === "°C" ? 1 : 2)) + suffix;
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

function updateRealTimeData() {
    // 1. Aggiorna Consumo
    const oldCons = parseFloat(document.getElementById('live-consumption').innerText);
    const newCons = 2 + Math.random() * 1.5;
    animateValue('live-consumption', oldCons, newCons, 800, " kW");
    consumptionChart.data.datasets[0].data.shift();
    consumptionChart.data.datasets[0].data.push(newCons);
    consumptionChart.update('none');

    // 2. Aggiorna Stato Salute
    const eff = 85 + Math.random() * 13;
    document.getElementById('efficiency-value').innerText = Math.round(eff) + '%';
    healthChart.data.datasets[0].data = [eff, 100 - eff];
    healthChart.update('none');

    // 3. Aggiorna Risorse
    resourceChart.data.datasets[0].data = resourceChart.data.datasets[0].data.map(v => Math.max(5, Math.min(40, v + (Math.random()*4 - 2))));
    resourceChart.update('none');

    // 4. Aggiorna Produzione
    const oldProd = totalProd;
    totalProd += Math.random() > 0.7 ? 1 : 0;
    if (totalProd !== oldProd) {
        animateValue('prod-total', oldProd, totalProd, 500, " unità");
    }
    document.getElementById('prod-progress').style.width = (totalProd / 1500 * 100) + '%';

    // 5. Aggiorna Anomalie
    anomalyChart.data.datasets[0].data = anomalyChart.data.datasets[0].data.map(p => ({
        x: p.x + (Math.random()*2 - 1),
        y: p.y + (Math.random()*2 - 1),
        r: Math.max(5, Math.min(25, p.r + (Math.random()*2 - 1)))
    }));
    anomalyChart.update('none');

    // 6. Aggiorna Ambiente
    const oldTemp = parseFloat(document.getElementById('temp-val').innerText);
    const newTemp = 21 + Math.random() * 3;
    animateValue('temp-val', oldTemp, newTemp, 1000, "°C");
    const h = Math.round(40 + Math.random() * 15);
    document.getElementById('hum-val').innerText = h + '%';
    envChart.data.datasets[0].data.shift();
    envChart.data.datasets[0].data.push(newTemp);
    envChart.data.datasets[1].data.shift();
    envChart.data.datasets[1].data.push(h);
    envChart.update('none');

    if (Math.random() > 0.9) addLogEntry();

    // Sincronizzazione Modale
    if (activeModalType && modalChartInstance) {
        if (activeModalType === 'consumption') {
            modalChartInstance.data.datasets[0].data.shift();
            modalChartInstance.data.datasets[0].data.push(1 + Math.random());
        }
        modalChartInstance.update('none');
    }
}

// --- Gestione Modale Analytics ---
let modalChartInstance = null;
let modalRadarInstance = null;
let activeModalType = null;

function openAnalyticsModal(type) {
    activeModalType = type;
    const modal = document.getElementById('analyticsModal');
    if (!modal) return;
    
    modal.classList.add('active');
    const modalBody = modal.querySelector('.modal-body');
    if (modalBody) modalBody.scrollTop = 0;

    setTimeout(() => {
        const title = document.getElementById('modalTitle');
        const subtitle = document.getElementById('modalSubtitle');
        const techSpecs = document.getElementById('modalTechSpecs');
        const alertsBox = document.getElementById('modalAlerts');
        
        let specsHTML = '';
        let alertsHTML = '';
        let mainChartConfig = {};

        if (type === 'consumption') {
            title.innerText = 'Energy Source Breakdown (SIEMENS)';
            subtitle.innerText = 'Analisi tri-fase del mix energetico';
            specsHTML = `<div class="tech-spec"><span class="tech-label">Grid</span><span class="tech-value">45%</span></div><div class="tech-spec"><span class="tech-label">Solar</span><span class="tech-value">35%</span></div><div class="tech-spec"><span class="tech-label">Battery</span><span class="tech-value">20%</span></div>`;
            mainChartConfig = {
                type: 'line',
                data: {
                    labels: Array(20).fill(''),
                    datasets: [
                        { label: 'Grid', data: Array(20).fill(0).map(() => Math.random()*10), borderColor: '#e74c3c', fill: true, backgroundColor: 'rgba(231,76,60,0.1)' },
                        { label: 'Solar', data: Array(20).fill(0).map(() => Math.random()*8), borderColor: '#f1c40f', fill: true, backgroundColor: 'rgba(241,196,15,0.1)' }
                    ]
                },
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { stacked: true } } }
            };
        } else if (type === 'health') {
            title.innerText = 'Predictive Health Score (SCHNEIDER)';
            subtitle.innerText = 'Parametri di longevità e stress hardware';
            specsHTML = `<div class="tech-spec"><span class="tech-label">MTBF</span><span class="tech-value">12.5k h</span></div>`;
            mainChartConfig = {
                type: 'radar',
                data: {
                    labels: ['Calore', 'Vibrazione', 'Carico', 'Elettronica', 'Rete'],
                    datasets: [{ label: 'Stato', data: [80, 95, 70, 85, 90], borderColor: '#2ecc71', backgroundColor: 'rgba(46,204,113,0.2)' }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            };
        } else if (type === 'resources') {
            title.innerText = 'Saturazione Reparti (ABB)';
            subtitle.innerText = 'Occupazione dinamica delle linee di lavoro';
            specsHTML = `<div class="tech-spec"><span class="tech-label">Status</span><span class="tech-value">Ottimizzato</span></div>`;
            mainChartConfig = {
                type: 'bar',
                data: {
                    labels: ['Reparto A', 'Reparto B', 'Reparto C', 'Reparto D'],
                    datasets: [{ label: 'Occupazione', data: [65, 45, 80, 30], backgroundColor: '#3498db', indexAxis: 'y' }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            };
        } else if (type === 'production') {
            title.innerText = 'Yield Waterfall (FANUC)';
            subtitle.innerText = 'Analisi scarti e output netto giornaliero';
            specsHTML = `<div class="tech-spec"><span class="tech-label">Netto</span><span class="tech-value">1,240</span></div>`;
            mainChartConfig = {
                type: 'bar',
                data: {
                    labels: ['Lordo', 'Scarti', 'Netto'],
                    datasets: [{ label: 'Unità', data: [1350, -110, 1240], backgroundColor: ['#3498db', '#e74c3c', '#2ecc71'] }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            };
        } else if (type === 'anomalies') {
            title.innerText = 'Event Cluster Analysis (PLC)';
            subtitle.innerText = 'Mappatura severità anomalie temporali';
            specsHTML = `<div class="tech-spec"><span class="tech-label">Eventi</span><span class="tech-value">8 Rilevati</span></div>`;
            mainChartConfig = {
                type: 'bubble',
                data: {
                    datasets: [{ label: 'Anomalie', data: Array(10).fill(0).map(() => ({ x: Math.random()*10, y: Math.random()*10, r: 5+Math.random()*20 })), backgroundColor: 'rgba(231,76,60,0.5)' }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            };
        } else if (type === 'env') {
            title.innerText = 'Climate Distribution (BOSCH)';
            subtitle.innerText = 'Analisi polare del microclima di precisione';
            specsHTML = `<div class="tech-spec"><span class="tech-label">Sensor Hub</span><span class="tech-value">Attivo</span></div>`;
            mainChartConfig = {
                type: 'polarArea',
                data: {
                    labels: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
                    datasets: [{ data: [22, 21, 23, 24, 22, 21, 22, 23], backgroundColor: 'rgba(52,152,219,0.3)' }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            };
        }

        techSpecs.innerHTML = specsHTML;
        if (modalChartInstance) modalChartInstance.destroy();
        if (modalRadarInstance) modalRadarInstance.destroy();
        const canvasMain = document.getElementById('modalChartMain');
        if (canvasMain) modalChartInstance = new Chart(canvasMain.getContext('2d'), mainChartConfig);
        
        const canvasRadar = document.getElementById('modalChartRadar');
        if (canvasRadar) {
            modalRadarInstance = new Chart(canvasRadar.getContext('2d'), {
                type: 'line',
                data: { labels: ['00:00', '06:00', '12:00', '18:00', '24:00'], datasets: [{ label: 'Trend', data: [10, 30, 45, 25, 15], borderColor: 'rgba(255,255,255,0.5)', tension: 0.4 }] },
                options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
            });
        }
    }, 100);
}

function closeAnalyticsModal() {
    document.getElementById('analyticsModal').classList.remove('active');
    activeModalType = null;
}

// Chiudi modale con tasto ESC
window.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAnalyticsModal();
});

function initAnalyticsEffects() {
    const cards = document.querySelectorAll('.stat-card');
    const types = ['consumption', 'health', 'resources', 'production', 'anomalies', 'env'];
    cards.forEach((card, index) => {
        let type = types[index] || 'consumption';
        card.setAttribute('onclick', `openAnalyticsModal('${type}')`);

        const wrapper = document.createElement('div');
        wrapper.className = 'stat-wrapper';
        card.parentNode.insertBefore(wrapper, card);
        const glow = document.createElement('div');
        glow.className = 'glow-wheel';
        wrapper.appendChild(glow);
        wrapper.appendChild(card);
        
        wrapper.addEventListener('mousemove', e => {
            const rect = wrapper.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const rotateX = (rect.height / 2 - y) / 60;
            const rotateY = (x - rect.width / 2) / 60;
            wrapper.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
        });
        wrapper.addEventListener('mouseleave', () => {
            wrapper.style.transform = `rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });
    });
}

function addLogEntry() {
    const logContainer = document.getElementById('event-log');
    if (!logContainer) return;
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    const now = new Date();
    const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0') + ':' + now.getSeconds().toString().padStart(2, '0');
    entry.innerHTML = `<span class="log-time">[${timeStr}]</span><span class="log-msg">Evento di sistema rilevato in area ${Math.floor(Math.random()*10)}</span><span class="log-tag">LIVE</span>`;
    logContainer.prepend(entry);
    if (logContainer.children.length > 20) logContainer.removeChild(logContainer.lastChild);
}

window.onload = () => {
    initAnalyticsEffects();
    setInterval(updateRealTimeData, 1500);
    for(let i=0; i<5; i++) addLogEntry();
    const grid = document.querySelector('.analytics-grid');
    if (grid) {
        new Sortable(grid, {
            animation: 350,
            ghostClass: 'sortable-ghost',
            dragClass: 'sortable-drag',
            forceFallback: true,
            onStart: () => document.body.classList.add('dragging'),
            onEnd: () => document.body.classList.remove('dragging')
        });
    }
};

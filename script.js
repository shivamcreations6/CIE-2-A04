let myChart;

const Ac_input = document.getElementById('Ac');
const fc_input = document.getElementById('fc');
const Am_input = document.getElementById('Am');
const fm_input = document.getElementById('fm');

const Ac_val = document.getElementById('Ac-val');
const fc_val = document.getElementById('fc-val');
const Am_val = document.getElementById('Am-val');
const fm_val = document.getElementById('fm-val');

// Calculations DOM
const calc_m = document.getElementById('calc-m');
const status_m = document.getElementById('status-m');
const calc_bw = document.getElementById('calc-bw');
const calc_pc = document.getElementById('calc-pc');
const calc_pt = document.getElementById('calc-pt');
const calc_psb = document.getElementById('calc-psb');
const calc_eta = document.getElementById('calc-eta');

function initChart() {
    const ctx = document.getElementById('signalsChart').getContext('2d');
    
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Modulated Signal (AM)',
                    data: [],
                    borderColor: '#a78bfa',
                    borderWidth: 2,
                    pointRadius: 0,
                    tension: 0.4
                },
                {
                    label: 'Message Signal',
                    data: [],
                    borderColor: '#3b82f6',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    pointRadius: 0,
                    tension: 0.4,
                    hidden: false
                },
                {
                    label: 'Carrier Signal',
                    data: [],
                    borderColor: '#10b981',
                    borderWidth: 1,
                    pointRadius: 0,
                    tension: 0.4,
                    hidden: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    enabled: true,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y.toFixed(2)} V`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Time (s)'
                    },
                    grid: {
                        color: '#334155'
                    },
                    ticks: {
                        maxTicksLimit: 10
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Amplitude (V)'
                    },
                    grid: {
                        color: '#334155'
                    }
                }
            }
        }
    });
}

function updateSimulation() {
    const Ac = parseFloat(Ac_input.value);
    const fc = parseFloat(fc_input.value);
    const Am = parseFloat(Am_input.value);
    const fm = parseFloat(fm_input.value);

    // Update labels
    Ac_val.innerText = Ac.toFixed(1);
    fc_val.innerText = fc.toFixed(0);
    Am_val.innerText = Am.toFixed(1);
    fm_val.innerText = fm.toFixed(1);

    // Calculations
    const m = Am / Ac;
    const bw = 2 * fm;
    const Pc = Math.pow(Ac, 2) / 2; // Assuming R=1 ohm
    const Pt = Pc * (1 + Math.pow(m, 2) / 2);
    const Psb = Pt - Pc;
    const eta = (Math.pow(m, 2) / (2 + Math.pow(m, 2))) * 100;

    // Update Calculation DOM
    calc_m.innerText = m.toFixed(2);
    if (m < 1) {
        status_m.innerText = "Under Modulated";
        status_m.style.color = "#10b981"; // Success
    } else if (m === 1) {
        status_m.innerText = "Perfectly Modulated";
        status_m.style.color = "#f59e0b"; // Warning
    } else {
        status_m.innerText = "Over Modulated";
        status_m.style.color = "#ef4444"; // Danger
    }

    calc_bw.innerText = bw.toFixed(1) + " Hz";
    calc_pc.innerText = Pc.toFixed(2) + " W";
    calc_pt.innerText = Pt.toFixed(2) + " W";
    calc_psb.innerText = Psb.toFixed(2) + " W";
    calc_eta.innerText = eta.toFixed(2) + " %";

    // Generate Waveform Data
    const labels = [];
    const amData = [];
    const msgData = [];
    const carrierData = [];

    // Simulate 0 to 0.5 seconds
    const duration = 0.5; 
    const sampleRate = 1000; // 1000 points

    for (let i = 0; i <= sampleRate; i++) {
        const t = (i / sampleRate) * duration;
        labels.push(t.toFixed(3));

        const msg = Am * Math.cos(2 * Math.PI * fm * t);
        const carrier = Ac * Math.cos(2 * Math.PI * fc * t);
        
        // AM Equation: s(t) = [Ac + Am*cos(2*pi*fm*t)] * cos(2*pi*fc*t)
        const modulated = (Ac + msg) * Math.cos(2 * Math.PI * fc * t);

        msgData.push(msg);
        carrierData.push(carrier);
        amData.push(modulated);
    }

    // Update Chart
    myChart.data.labels = labels;
    myChart.data.datasets[0].data = amData;
    myChart.data.datasets[1].data = msgData;
    myChart.data.datasets[2].data = carrierData;
    
    // Dynamically adjust Y scale to fit with 20% padding
    const maxY = (Ac + Am) * 1.2; 
    myChart.options.scales.y.min = -maxY;
    myChart.options.scales.y.max = maxY;

    myChart.update();
}

// Event Listeners
[Ac_input, fc_input, Am_input, fm_input].forEach(input => {
    input.addEventListener('input', updateSimulation);
});

// Initialize
initChart();
updateSimulation();

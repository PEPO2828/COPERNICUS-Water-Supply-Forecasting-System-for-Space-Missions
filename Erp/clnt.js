/**
 * @NApiVersion 2.1
 * @NScriptType ClientScript
 */
define([], () => {
  let chartInstance = null;

  function pageInit() {
    // Para que funcione con botones en HTML con onclick
    window.actualizarSimulacionYGrafica = actualizarSimulacionYGrafica;
    window.predecirDiasPorConsumo = predecirDiasPorConsumo;

    // Registrar plugin de anotaciones si está disponible
    try {
      const ann = window?.['chartjs-plugin-annotation']?.default || window?.['chartjs-plugin-annotation'] || window?.ChartAnnotation;
      if (ann && typeof Chart?.register === 'function') {
        Chart.register(ann);
      }
    } catch (e) {
      console.warn('Annotation plugin not registered:', e);
    }

    const btnCalc = document.getElementById('btn_calcular');
    const btnPred = document.getElementById('btn_prediccion_dias');

    if (btnCalc) {
      btnCalc.addEventListener('click', function (e) {
        e.preventDefault();
        actualizarSimulacionYGrafica();
      });
    }
    if (btnPred) {
      btnPred.addEventListener('click', function (e) {
        e.preventDefault();
        predecirDiasPorConsumo();
      });
    }
  }

  function saveRecord() {
    return true;
  }

  function hablar(texto) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();

    const speak = () => {
      const voz = new SpeechSynthesisUtterance(texto);
      voz.lang = 'en-US';
      const voces = speechSynthesis.getVoices();
      const vozIngles =
        voces.find(v => v.lang === 'en-US' && v.name.toLowerCase().includes('google')) ||
        voces.find(v => v.lang === 'en-US');
      if (vozIngles) voz.voice = vozIngles;
      speechSynthesis.speak(voz);
    };

    if (speechSynthesis.getVoices().length === 0) {
      speechSynthesis.onvoiceschanged = () => speak();
    } else {
      speak();
    }
  }

  function actualizarSimulacionYGrafica() {
    try {
      const dias = parseFloat(document.getElementById('dias_mision')?.value) || 0;
      const consumo = parseFloat(document.getElementById('consumo_diario')?.value) || 0;
      const stock = parseFloat(document.getElementById('stock_actual')?.value) || 0;
      const eficienciaRaw = document.getElementById('eficiencia_reciclaje')?.value || '0';
      const eficiencia = (parseFloat(String(eficienciaRaw).replace('%', '')) || 0) / 100;

      if (dias <= 0) return;

      const consumoNeto = consumo * (1 - eficiencia);
      const umbralMinimo = consumoNeto * 3;
      const diasAgotamiento = consumoNeto > 0 ? stock / consumoNeto : Infinity;

      let nivelRiesgo = '';
      if (diasAgotamiento >= dias * 2) nivelRiesgo = 'optimo';
      else if (diasAgotamiento >= dias) nivelRiesgo = 'moderado';
      else nivelRiesgo = 'critico';

      const estadoLabels = {
        optimo: '✅ Optimal',
        moderado: '⚠️ Moderate',
        critico: '🚨 Risky'
      };
      const colorLabels = {
        optimo: '#2ecc71',
        moderado: '#f1c40f',
        critico: '#e74c3c'
      };
      const estado = estadoLabels[nivelRiesgo];
      const color = colorLabels[nivelRiesgo];

      const summary = document.getElementById('summary_text');
      if (summary) {
        summary.innerHTML = `
          <div style="
            background-color: rgba(0, 168, 255, 0.1);
            border: 1px solid ${color};
            border-left: 5px solid ${color};
            border-radius: 10px;
            padding: 20px;
            font-size: 18px;
            color: #00f2ff;
            font-family: 'Orbitron', monospace;
            box-shadow: 0 0 10px rgba(0,168,255,0.3);
          ">
            <div style="color: ${color}; font-weight: bold; font-size: 20px; margin-bottom: 10px;">
              ${estado}
            </div>
            <div>⏳ <b>Estimated Days:</b> ${diasAgotamiento === Infinity ? 'Unlimited' : diasAgotamiento.toFixed(1)}</div>
            <div>🧪 <b>Projected Net Consumption:</b> ${(consumoNeto * dias).toFixed(1)} L</div>
            <div>💧 <b>Available Stock:</b> ${stock.toFixed(1)} L</div>
            <div>🔸 <b>Minimum Safe Level:</b> ${umbralMinimo.toFixed(1)} L</div>
          </div>`;
        summary.style.borderLeft = `3px solid ${color}`;
      }

      const mensajes = {
        critico: [
          '⚠️ Critical water level! ASTRO-AI recommends immediate intervention.',
          'Warning: Approaching safety threshold.',
          'Emergency situation detected. Activate contingency protocols.'
        ],
        moderado: [
          '🟡 Moderate risk. Keep monitoring the situation.',
          'Elevated consumption detected. Reinforced monitoring recommended.',
          'Moderate level. Consider preventive adjustments.'
        ],
        optimo: [
          '✅ Stable water supply. Passive monitoring active.',
          'Resources are sufficient. Normal operations ongoing.',
          'ASTRO-AI detects no anomalies in consumption.'
        ]
      };
      const recomendaciones = {
        critico: [
          '⚠️ Reduce daily water usage immediately.',
          '🚨 Activate emergency water recycling protocols.',
          '🛑 Request external resupply if available.'
        ],
        moderado: [
          '🔄 Consider reducing consumption slightly.',
          '📊 Monitor closely and optimize usage.',
          '⚙️ Check efficiency of recycling systems.'
        ],
        optimo: [
          '✅ No action required. System is stable.',
          '📈 Water level is optimal. Continue monitoring.',
          '👍 All parameters are within safe range.'
        ]
      };

      const aleatorio = (arr) => arr[Math.floor(Math.random() * arr.length)];

      const astroAI = document.getElementById('astro_ai_box');
      if (astroAI) {
        const frase = aleatorio(mensajes[nivelRiesgo]);
        astroAI.innerHTML = `🤖 <b>ASTRO-AI:</b> ${frase}`;
        if (nivelRiesgo !== 'optimo') hablar(frase);
      }

      const recBox = document.getElementById('recomendacion_ai');
      if (recBox) {
        recBox.innerHTML = `<b>Recommendation:</b> ${aleatorio(recomendaciones[nivelRiesgo])}`;
      }

      const labels = [];
      const data = [];
      let stockTemp = stock;
      for (let i = 1; i <= dias; i++) {
        labels.push(`Day ${i}`);
        stockTemp -= consumoNeto;
        data.push(stockTemp > 0 ? Number(stockTemp.toFixed(1)) : 0);
      }

      const ctx = document.getElementById('graficaAgua');
      if (chartInstance) {
        chartInstance.data.labels = labels;
        chartInstance.data.datasets = [{
          ...chartInstance.data.datasets[0],
          data
        }];
        chartInstance.update('none');
      } else if (ctx) {
        chartInstance = new Chart(ctx, {
          type: 'line',
          data: {
            labels,
            datasets: [{
              label: 'Water Stock (Liters)',
              data,
              fill: true,
              borderColor: 'rgb(0, 168, 255)',
              backgroundColor: 'rgba(0, 168, 255, 0.2)',
              tension: 0.1
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: { ticks: { color: '#d2dae2' }, grid: { color: '#485460' } },
              x: { ticks: { color: '#d2dae2' }, grid: { color: '#485460' } }
            },
            plugins: {
              legend: { labels: { color: '#d2dae2' } },
              annotation: {
                annotations: {
                  dangerLine: {
                    type: 'line',
                    yMin: umbralMinimo,
                    yMax: umbralMinimo,
                    borderColor: 'orange',
                    borderWidth: 2,
                    label: {
                      enabled: true,
                      content: `Min. Safe Level (${umbralMinimo.toFixed(1)} L)`,
                      position: 'end',
                      backgroundColor: 'orange',
                      color: 'black',
                      font: { weight: 'bold' }
                    }
                  }
                }
              }
            }
          }
        });
      }

      const fillDiv = document.getElementById('fillLevel');
      const dropLabel = document.getElementById('dropLabel');
      if (fillDiv && dropLabel) {
        const porcentaje = Math.max(0, Math.min(100, (diasAgotamiento / dias) * 100));
        fillDiv.style.height = `${porcentaje}%`;
        dropLabel.textContent = `${porcentaje.toFixed(0)}%`;

        let colorGota = '#e74c3c';
        if (diasAgotamiento >= dias * 2) colorGota = '#2ecc71';
        else if (diasAgotamiento >= dias) colorGota = '#f1c40f';

        fillDiv.style.backgroundColor = colorGota;
        dropLabel.style.color = colorGota;
      }

    } catch (e) {
      console.error('Error en simulación:', e);
    }
  }

  function predecirDiasPorConsumo() {
    try {
      const consumo = parseFloat(document.getElementById('consumo_diario')?.value) || 0;
      const stock = parseFloat(document.getElementById('stock_actual')?.value) || 0;
      const eficienciaRaw = document.getElementById('eficiencia_reciclaje')?.value || '0';
      const eficiencia = (parseFloat(String(eficienciaRaw).replace('%', '')) || 0) / 100;

      if (stock <= 0 || consumo <= 0) {
        alert('Valores de stock o consumo no válidos.');
        return;
      }

      const consumoNeto = consumo * (1 - eficiencia);
      const diasEstimados = consumoNeto > 0 ? stock / consumoNeto : Infinity;

      const consumoIdeal = stock / 30;
      const consumoModerado = consumoIdeal * 1.4;

      let nivel = '', color = '';
      if (consumo <= consumoIdeal) { nivel = 'Óptimo'; color = '#2ecc71'; }
      else if (consumo <= consumoModerado) { nivel = 'Moderado'; color = '#f1c40f'; }
      else { nivel = 'Riesgoso'; color = '#e74c3c'; }

      const traduccionNivel = { 'Óptimo': 'Optimal', 'Moderado': 'Moderate', 'Riesgoso': 'Risky' };

      const astro = document.getElementById('astro_ai_box');
      if (astro) {
        astro.innerHTML = `
          🤖 <b>ASTRO-AI:</b><br/>
          With a daily consumption of <b>${consumo.toFixed(1)} L/day</b> (level: <b style="color:${color};">${nivel}</b>),<br/>
          water will last for <b>${diasEstimados === Infinity ? 'Unlimited' : diasEstimados.toFixed(1)}</b> days.<br/>
          Evaluated level: <b style="color:${color};">${nivel}</b>.
        `;
        hablar(`With that consumption, water will last ${diasEstimados === Infinity ? 'unlimited' : diasEstimados.toFixed(0)} days. Level ${traduccionNivel[nivel]}.`);
      }

      if (chartInstance) {
        const data = [];
        let stockTemp = stock;
        let i = 1;
        while (stockTemp > 0 && i <= 100) {
          stockTemp -= consumoNeto;
          data.push(stockTemp > 0 ? Number(stockTemp.toFixed(1)) : 0);
          i++;
        }

        chartInstance.data.labels = Array.from({ length: data.length }, (_, idx) => `Day ${idx + 1}`);
        chartInstance.data.datasets.push({
          label: 'Projection by Current Consumption',
          data,
          fill: false,
          borderColor: 'red',
          borderDash: [8, 4],
          tension: 0.1
        });

        const fillDiv = document.getElementById('fillLevel');
        const dropLabel = document.getElementById('dropLabel');
        if (fillDiv && dropLabel) {
          const porcentaje = Math.max(0, Math.min(100, (stock / (consumoNeto * 30)) * 100));
          fillDiv.style.height = `${porcentaje}%`;
          dropLabel.textContent = `${porcentaje.toFixed(0)}%`;
        }

        chartInstance.update('none');
      }

    } catch (e) {
      console.error('Error en predicción:', e);
    }
  }

  return { pageInit, saveRecord };
});
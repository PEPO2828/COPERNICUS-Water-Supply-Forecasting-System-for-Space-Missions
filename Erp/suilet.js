
/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
define(['N/ui/serverWidget'], (serverWidget) => {
    const onRequest = (context) => {
        const form = serverWidget.createForm({
            title: 'Water Shortage Forecasting Simulator – Space Mission'
        });

        // Estilo CSS
        const cssField = form.addField({
            id: 'custpage_css_styles',
            type: serverWidget.FieldType.INLINEHTML,
            label: ' '
        });

        cssField.defaultValue = `
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700&display=swap');
        @import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css');

        body, #content_wrapper {
          background-color: #1e272e !important;
          font-family: 'Orbitron', sans-serif !important;
        }

       .uir-page-title {
  display: flex !important;
  justify-content: center !important;
  width: 100% !important;
}

.uir-page-title-text {
  font-size: 26px !important;
  color: #00a8ff !important;
  text-shadow: 0 0 8px rgba(0,168,255,0.5);
  font-weight: 700;
}

        input, select {
          padding: 8px;
          font-size: 14px;
          border: 1px solid #485460;
          border-radius: 5px;
          background-color: #2c3a47;
          color: #fff;
          width: 100%;
        }

.neon-title {
  font-size: 20px !important;
  color: #0a0a0a !important;
  font-weight: 600 !important;
  text-shadow: none !important;
  margin-bottom: 10px !important;
  line-height: 1.4 !important;
  text-align: left;
}
          .seccion-titulo {
          font-size: 22px;
          color: #00a8ff;
          text-shadow: 0 0 8px rgba(0,168,255,0.5);
          font-weight: 700;
          margin-bottom: 10px;
        }

        .status-box {
          border-radius: 10px;
          padding: 15px 20px;
          margin-top: 20px;
          font-family: 'Orbitron', sans-serif;
          box-shadow: 0 0 20px rgba(0, 255, 255, 0.3);
        }

        .estado-optimo {
          background-color: #d1fcd3;
          color: #00b894;
          border-left: 5px solid #00b894;
        }

        .estado-moderado {
          background-color: #fff9c4;
          color: #fbc02d;
          border-left: 5px solid #fbc02d;
        }

        .estado-critico {
          background-color: #ffebee;
          color: #d32f2f;
          border-left: 5px solid #d32f2f;
        }

        .water-drop {
          position: relative;
          width: 120px;
          height: 160px;
          background: radial-gradient(circle at 50% 20%, #7fdbff 30%, #007BFF 80%);
          border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
          overflow: hidden;
          box-shadow: 0 0 20px rgba(0, 168, 255, 0.6);
          margin: 0 auto;
        }

        .fill {
          position: absolute;
          bottom: 0;
          width: 100%;
          background: linear-gradient(to top, #00aaff, #00d5ff);
          transition: height 1s ease-in-out;
        }

        .drop-label {
          position: absolute;
          width: 100%;
          text-align: center;
          top: 50%;
          transform: translateY(-50%);
          color: #fff;
          font-weight: bold;
          font-size: 16px;
          text-shadow: 0 0 5px #000;
        }

        #astro_ai_box {
          margin-top: 20px;
          padding: 15px;
          background-color: #2c3a47;
          border-left: 3px solid #00a8ff;
          color: #00a8ff;
          font-size: 14px;
          box-shadow: 0 0 10px rgba(0,168,255,0.4);
          border-radius: 10px;
        }

        #dashboard_wrapper {
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
        }

        #param_wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          margin-bottom: 30px;
        }

        #param_inputs {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          justify-content: center;
        }

        #content_rows {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 40px;
        }

        @media (max-width: 768px) {
          #content_rows {
            flex-direction: column;
            align-items: center;
          }
        }

        button {
          padding: 10px 20px;
          border-radius: 6px;
          border: none;
          background-color: #00a8ff;
          color: white;
          font-weight: bold;
          cursor: pointer;
        }

        button:hover {
          background-color: #0092e0;
        }

        #param_inputs label {
  font-size: 16px !important;
  color: #080808 !important;
  font-weight: 600 !important;
  display: block;
  margin-bottom: 5px;
}

#param_inputs input {
  font-size: 16px !important;
  padding: 10px 12px !important;
  border-radius: 6px !important;
}

      </style>
    `;

        // HTML con inputs + columnas
        const htmlField = form.addField({
            id: 'custpage_resultado_simulacion',
            type: serverWidget.FieldType.INLINEHTML,
            label: ' '
        });

        htmlField.defaultValue = `
  <div id="dashboard_wrapper">
    <!-- Parameters -->
    <div id="param_wrapper">
      <div id="param_inputs">
        <div>
          <label>Days:</label>
          <input type="number" id="dias_mision" value="30" />
        </div>
        <div>
          <label>Daily Consumption (L):</label>
          <input type="number" id="consumo_diario" value="10" />
        </div>
        <div>
          <label>Efficiency (%):</label>
          <input type="number" id="eficiencia_reciclaje" value="75" />
        </div>
        <div>
          <label>Stock (L):</label>
          <input type="number" id="stock_actual" value="500" />
        </div>
      </div>
     <div style="display: flex; gap: 10px; margin-top: 10px;">
        <button id="btn_calcular" onclick="actualizarSimulacionYGrafica()">Calculate</button>
        <button id="btn_prediccion_dias" onclick="predecirDiasPorConsumo()">Predict Days</button>
    </div>

    </div>

    <!-- Content section -->
    <div id="content_rows">
      <!-- Left -->
      <div style="flex: 1; min-width: 300px;">
        <h3 class="neon-title">Result</h3>
        <div id="summary_text" style="margin-top: 10px;">Initializing simulation...</div>
        <div id="astro_ai_box">🤖 <b>ASTRO-AI:</b> Waiting for data...</div>
        <div id="waterDropContainer" style="margin-top: 30px;">
          <div class="water-drop">
            <div class="fill" id="fillLevel" style="height: 100%;"></div>
            <div class="drop-label" id="dropLabel">100%</div>
          </div>
        </div>
      </div>

      <!-- Right -->
      <div style="flex: 2; min-width: 500px;">
        <h3 class="neon-title">Water Stock Projection</h3>
        <div style="position: relative; height: 55vh;">
          <canvas id="graficaAgua"></canvas>
        </div>
      </div>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/chart.js"><\/script>
  <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-annotation@1.1.0"></script>
`;

        form.clientScriptModulePath = 'SuiteBundles/STL Pepo/Script Stl/IAC_water_clnt.js';
        context.response.writePage(form);
    };

    return { onRequest };
});
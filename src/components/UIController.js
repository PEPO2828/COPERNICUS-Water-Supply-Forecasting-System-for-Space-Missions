// Manages all interactions with the DOM.

const domElements = {
    simulationForm: document.getElementById('simulation-form'),
    missionDurationInput: document.getElementById('mission-duration-input'),
    dailyConsumptionInput: document.getElementById('daily-consumption-input'),
    recyclingEfficiencyInput: document.getElementById('recycling-efficiency-input'),
    initialStockInput: document.getElementById('initial-stock-input'),
    runSimulationButton: document.getElementById('run-simulation-button'),
    predictDepletionButton: document.getElementById('predict-depletion-button'),
    systemStatusValue: document.getElementById('system-status-value'),
    depletionDaysValue: document.getElementById('depletion-days-value'),
    netConsumptionValue: document.getElementById('net-consumption-value'),
    astroAILogMessage: document.getElementById('astro-ai-log-message'),
    waterStockChartCanvas: document.getElementById('water-stock-chart'),
};

// Retrieves the current values from the simulation form.
function getSimulationInputs() {
    return {
        duration: parseInt(domElements.missionDurationInput.value, 10),
        consumption: parseFloat(domElements.dailyConsumptionInput.value),
        efficiency: parseFloat(domElements.recyclingEfficiencyInput.value),
        stock: parseFloat(domElements.initialStockInput.value),
    };
}

const systemStatusToCssClass = {
    'Óptimo': 'optimal',
    'Moderado': 'moderate',
    'Crítico': 'critical',
    'PENDING': 'pending'
};

// Displays the main simulation results in the UI.
function displaySimulationResults(simulationResults) {
    domElements.systemStatusValue.textContent = simulationResults.status;
    domElements.depletionDaysValue.textContent = simulationResults.daysToDepletion;
    domElements.netConsumptionValue.textContent = simulationResults.netConsumption;
    updateAILog(simulationResults.aiMessage, simulationResults.status === 'Crítico');

    domElements.systemStatusValue.className = 'value'; // Reset classes
    const statusClass = systemStatusToCssClass[simulationResults.status] || 'pending';
    domElements.systemStatusValue.classList.add(statusClass);
}

// Updates the AI log with a new message.
function updateAILog(message, isCritical = false) {
    domElements.astroAILogMessage.textContent = message;
    if (isCritical) {
        domElements.astroAILogMessage.classList.add('critical-text');
    } else {
        domElements.astroAILogMessage.classList.remove('critical-text');
    }
}

// Adds an event listener for the 'Simulate' button.
function addSimulationButtonListener(handler) {
    domElements.runSimulationButton.addEventListener('click', handler);
}

// Adds an event listener for the 'Predict Days' button.
function addPredictionButtonListener(handler) {
    domElements.predictDepletionButton.addEventListener('click', handler);
}

// Returns the rendering context for the chart canvas.
function getChartCanvasContext() {
    return domElements.waterStockChartCanvas.getContext('2d');
}

export const UIController = {
    getSimulationInputs,
    displaySimulationResults,
    updateAILog,
    addSimulationButtonListener,
    addPredictionButtonListener,
    getChartCanvasContext,
};

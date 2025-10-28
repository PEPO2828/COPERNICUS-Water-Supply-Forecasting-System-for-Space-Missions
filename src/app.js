import { UIController } from './components/UIController.js';
import { ChartRenderer } from './components/ChartRenderer.js';
import { ForecastService } from './services/ForecastService.js';
import { SpeechService } from './services/SpeechService.js';
import { Mission } from './domain/Mission.js';

// Initializes the application and sets up event listeners.
function initializeApp() {
    const chartCanvasContext = UIController.getChartCanvasContext();
    ChartRenderer.initialize(chartCanvasContext);

    // Orchestrates the main simulation process.
    const handleSimulation = () => {
        try {
            const missionInputs = UIController.getSimulationInputs();
            const mission = new Mission(missionInputs);
            const simulationResults = ForecastService.runMissionSimulation(mission);

            UIController.displaySimulationResults(simulationResults);
            ChartRenderer.render(simulationResults.mainProjection, simulationResults.safeLevel);

            if (simulationResults.status === 'Crítico') {
                SpeechService.speak(simulationResults.aiMessage);
            }
        } catch (error) {
            handleError(error);
        }
    };

    // Orchestrates the prediction process.
    const handlePrediction = () => {
        try {
            const missionInputs = UIController.getSimulationInputs();
            const mission = new Mission(missionInputs);
            const predictionResults = ForecastService.runPredictionSimulation(mission);

            UIController.updateAILog(predictionResults.aiMessage);
            ChartRenderer.showPredictionLine(predictionResults.predictionProjection);

        } catch (error) {
            handleError(error);
        }
    };

    // Handles any errors during the simulation process.
    const handleError = (error) => {
        console.error("Simulation Error:", error);
        UIController.updateAILog(`Error: ${error.message}`);
    };

    // Wire up the event listeners.
    UIController.addSimulationButtonListener(handleSimulation);
    UIController.addPredictionButtonListener(handlePrediction);

    // Run the initial simulation on page load.
    handleSimulation();
}

document.addEventListener('DOMContentLoaded', initializeApp);

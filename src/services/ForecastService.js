// Handles the core business logic for all mission simulation scenarios.

const SYSTEM_STATUS = {
    OPTIMAL: 'Óptimo',
    MODERATE: 'Moderado',
    CRITICAL: 'Crítico',
};

// Calculates the core metrics based on mission parameters.
function calculateSimulationMetrics(mission) {
    const netDailyConsumption = mission.consumption * (1 - mission.efficiency / 100);
    const waterDepletionDays = netDailyConsumption > 0 ? mission.stock / netDailyConsumption : Infinity;
    const safeWaterLevel = netDailyConsumption * 3; // 3 days of reserve
    return { netDailyConsumption, waterDepletionDays, safeWaterLevel };
}

// Generates a day-by-day projection of water stock.
function generateWaterStockProjection(initialStock, netDailyConsumption, duration) {
    const waterStockProjection = [];
    let currentStock = initialStock;
    for (let day = 0; day <= duration; day++) {
        waterStockProjection.push({ day, stock: Math.max(0, currentStock) });
        currentStock -= netDailyConsumption;
    }
    return waterStockProjection;
}

// Determines the system status based on depletion days versus mission duration.
function determineSystemStatus(waterDepletionDays, missionDuration) {
    if (waterDepletionDays >= missionDuration * 2) {
        return SYSTEM_STATUS.OPTIMAL;
    }
    if (waterDepletionDays >= missionDuration) {
        return SYSTEM_STATUS.MODERATE;
    }
    return SYSTEM_STATUS.CRITICAL;
}

// Generates a contextual message from the AI based on the simulation status.
function getAILogMessage(status) {
    switch (status) {
        case SYSTEM_STATUS.OPTIMAL:
            return 'Abastecimiento estable. Todos los sistemas nominales.';
        case SYSTEM_STATUS.MODERATE:
            return 'Atención: niveles reducidos. Ajustar consumo.';
        case SYSTEM_STATUS.CRITICAL:
            return 'Alerta crítica. Activar protocolos de emergencia.';
        default:
            return 'Unable to assess status.';
    }
}

// Runs a standard simulation based on the mission's planned duration.
function runMissionSimulation(mission) {
    const { netDailyConsumption, waterDepletionDays, safeWaterLevel } = calculateSimulationMetrics(mission);
    const status = determineSystemStatus(waterDepletionDays, mission.duration);
    const waterStockProjection = generateWaterStockProjection(mission.stock, netDailyConsumption, mission.duration);

    return {
        netConsumption: netDailyConsumption.toFixed(2),
        daysToDepletion: waterDepletionDays === Infinity ? 'Infinite' : Math.floor(waterDepletionDays),
        status,
        safeLevel: safeWaterLevel,
        aiMessage: getAILogMessage(status),
        mainProjection: waterStockProjection,
    };
}

// Runs a prediction simulation to see how long the current stock will last.
function runPredictionSimulation(mission) {
    const { netDailyConsumption, waterDepletionDays } = calculateSimulationMetrics(mission);
    // The prediction runs for the full depletion period, capped at a reasonable number for performance.
    const predictionDuration = Math.min(Math.floor(waterDepletionDays), mission.duration * 3);
    const depletionPredictionProjection = generateWaterStockProjection(mission.stock, netDailyConsumption, predictionDuration);

    return {
        predictionProjection: depletionPredictionProjection,
        aiMessage: `Con los parámetros actuales, el abastecimiento durará aproximadamente ${Math.floor(waterDepletionDays)} días.`
    };
}

export const ForecastService = {
    runMissionSimulation,
    runPredictionSimulation,
};

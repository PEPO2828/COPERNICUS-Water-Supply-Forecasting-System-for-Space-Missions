// Handles rendering and updating the simulation chart.

let simulationChart = null;
let chartContainerElement = null;

const simulationChartConfig = {
    type: 'line',
    data: {
        datasets: []
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 800,
            easing: 'easeOutQuart',
        },
        scales: {
            y: {
                beginAtZero: true,
                title: { display: true, text: 'Stock (Liters)', color: '#8fb3c6' },
                ticks: { color: '#8fb3c6' },
                grid: { color: 'rgba(255,255,255,.06)' }
            },
            x: {
                title: { display: true, text: 'Mission Day', color: '#8fb3c6' },
                ticks: { color: '#8fb3c6' },
                grid: { color: 'rgba(255,255,255,.06)' }
            }
        },
        plugins: {
            legend: {
                position: 'top',
                align: 'end',
                labels: { 
                    color: '#8fb3c6',
                    usePointStyle: true,
                    boxWidth: 8
                }
            },
            tooltip: {
                mode: 'index',
                intersect: false,
                backgroundColor: '#0f1a24',
                titleColor: '#e6f0ff',
                bodyColor: '#e6f0ff',
                borderColor: '#2b4f66',
                borderWidth: 1,
            }
        }
    }
};

// Initializes the chart on a given canvas context.
function initializeChart(canvasContext) {
    if (simulationChart) {
        simulationChart.destroy();
    }
    simulationChart = new Chart(canvasContext, simulationChartConfig);
    chartContainerElement = canvasContext.canvas.parentElement;
    observeChartResize();
}

// Renders the main simulation data on the chart.
function renderChart(waterStockProjection, safeWaterLevel) {
    if (!simulationChart) return;

    const labels = waterStockProjection.map(projection => projection.day);
    const stockData = waterStockProjection.map(projection => projection.stock);

    simulationChart.data.labels = labels;
    simulationChart.data.datasets = [
        {
            label: 'Water Stock',
            data: stockData,
            borderColor: '#00a8ff',
            backgroundColor: 'rgba(0, 168, 255, 0.1)',
            fill: true,
            tension: 0.25,
            borderWidth: 2,
        },
        {
            label: 'Safe Level',
            data: new Array(labels.length).fill(safeWaterLevel),
            borderColor: '#facc15',
            borderDash: [8, 4],
            fill: false,
            pointRadius: 0,
            borderWidth: 2,
        }
    ];
    simulationChart.update();
}

// Adds or updates the prediction line on the chart.
function displayPredictionLine(depletionPredictionProjection) {
    if (!simulationChart) return;

    const predictionDataset = {
        label: 'Predicted Depletion',
        data: depletionPredictionProjection.map(projection => projection.stock),
        borderColor: '#f43f5e',
        borderDash: [8, 4],
        fill: false,
        pointRadius: 0,
        borderWidth: 2,
    };

    const existingIndex = simulationChart.data.datasets.findIndex(dataset => dataset.label === 'Predicted Depletion');
    if (existingIndex > -1) {
        simulationChart.data.datasets[existingIndex] = predictionDataset;
    } else {
        simulationChart.data.datasets.push(predictionDataset);
    }
    
    const allDays = [...simulationChart.data.labels, ...depletionPredictionProjection.map(projection => projection.day)];
    const maxDay = Math.max(...allDays);
    const newLabels = Array.from({ length: maxDay + 1 }, (_, i) => i);
    
    simulationChart.data.labels = newLabels;
    simulationChart.update();
}

// Sets up a ResizeObserver to handle chart resizing.
function observeChartResize() {
    if (!chartContainerElement) return;
    const resizeObserver = new ResizeObserver(() => {
        if (simulationChart) {
            simulationChart.resize();
        }
    });
    resizeObserver.observe(chartContainerElement);
}

export const ChartRenderer = {
    initialize: initializeChart,
    render: renderChart,
    showPredictionLine: displayPredictionLine,
};

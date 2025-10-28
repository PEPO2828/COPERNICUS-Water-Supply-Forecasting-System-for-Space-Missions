# AstroWater Forecaster (v2)

A standalone web application to simulate and forecast water supply for long-duration space missions. This project uses vanilla HTML, CSS, and JavaScript (ES6+), with a strong emphasis on Clean Architecture and SOLID principles.

This is an advanced version with more detailed simulation parameters and dual simulation modes.

## Features

-   **Dual Simulation Modes**:
    -   **Simulate**: Forecasts water supply over a fixed mission duration.
    -   **Predict Days**: Calculates the total number of days the supply will last, regardless of mission length.
-   **Detailed Parameters**: Includes mission duration, crew size, daily consumption, recycling efficiency, and initial stock.
-   **Dynamic Visualization**: Renders a multi-dataset chart showing:
    -   The main water stock projection.
    -   A minimum safe level threshold.
    -   An optional predictive line showing the full depletion timeline.
-   **Rich Feedback**: Provides a system status (Óptimo, Moderado, Crítico), key performance indicators (KPIs), and contextual AI-generated messages.
-   **(Optional) Voice Alerts**: Uses the Web Speech API to read out critical status messages.

## Tech Stack

-   **HTML5 / CSS3 / JavaScript (ES6+ Modules)**
-   **Chart.js**: For data visualization.
-   **Google Fonts**: [Orbitron](https://fonts.google.com/specimen/Orbitron) for the UI.

## Running the Application

This project is 100% client-side and requires no build process.

1.  Clone or download the repository.
2.  Serve the files from a local web server to handle ES6 module loading correctly.
    -   If you use **Visual Studio Code**, install the **Live Server** extension, right-click `index.html`, and select "Open with Live Server".
    -   Alternatively, run `python -m http.server` or any other local server from the project root.
3.  Open the provided URL in your browser.

## Architecture & SOLID Principles

The application is structured to be modular, scalable, and easy to maintain.

-   `src/domain/Mission.js`
    -   **Single Responsibility Principle (SRP):** Represents the mission's data model. Its only job is to hold state and perform basic validation.

-   `src/services/ForecastService.js`
    -   **SRP:** Contains all core business logic for calculations. It is completely decoupled from the UI.
    -   **Open/Closed Principle (OCP):** Designed to be extensible. A new simulation type (e.g., for energy) could be added as a new function without modifying the existing ones.

-   `src/services/SpeechService.js`
    -   **SRP:** Has only one responsibility: interacting with the Web Speech API. This optional feature is completely isolated.

-   `src/components/UIController.js`
    -   **SRP:** Manages all DOM interactions—reading inputs, displaying results, and listening for events.

-   `src/components/ChartRenderer.js`
    -   **SRP:** Only knows how to draw and update the chart. It receives data and renders it.
    -   **Dependency Inversion Principle (DIP):** The rest of the application depends on the `ChartRenderer` abstraction, not on `Chart.js` directly. This makes the charting library swappable.

-   `src/app.js`
    -   The **orchestrator**. It initializes all modules and wires them together, managing the data flow and demonstrating DIP by composing the application from its independent parts.

### Project Structure

```
.
├── assets
│   └── css
│       └── style.css
├── src
│   ├── app.js              # Main application orchestrator
│   ├── components
│   │   ├── ChartRenderer.js
│   │   └── UIController.js
│   ├── domain
│   │   └── Mission.js
│   └── services
│       ├── ForecastService.js
│       └── SpeechService.js
├── index.html
└── README.md
```

// Represents the core data model for a space mission simulation.
export class Mission {
    /**
     * @param {object} missionParameters
     * @param {number} missionParameters.duration - Duration of the mission in days.
     * @param {number} missionParameters.consumption - Water consumption per day in Liters.
     * @param {number} missionParameters.efficiency - Water recycling efficiency as a percentage (0-100).
     * @param {number} missionParameters.stock - Initial water stock in Liters.
     */
    constructor({ duration, consumption, efficiency, stock }) {
        const missionProperties = { duration, consumption, efficiency, stock };
        if (Object.values(missionProperties).some(value => value === undefined || value < 0) || efficiency > 100) {
            throw new Error('Invalid mission data. All values must be positive, and efficiency cannot exceed 100.');
        }

        this.duration = duration;
        this.consumption = consumption;
        this.efficiency = efficiency;
        this.stock = stock;
    }
}

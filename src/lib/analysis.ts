import { type GlucoseReading } from './dexcom';

export interface Metrics {
    average: number;
    gmi: number;
    timeInRange: number; // 70-180
    timeLow: number; // <70
    timeHigh: number; // >180
    stdDev: number;
}

export const calculateMetrics = (readings: GlucoseReading[]): Metrics => {
    if (readings.length === 0) {
        return {
            average: 0,
            gmi: 0,
            timeInRange: 0,
            timeLow: 0,
            timeHigh: 0,
            stdDev: 0,
        };
    }

    const values = readings.map(r => r.Value);
    const sum = values.reduce((a, b) => a + b, 0);
    const average = sum / values.length;

    // GMI Calculation: 3.31 + 0.02392 * mean_glucose_mg_dl
    const gmi = 3.31 + 0.02392 * average;

    const lowCount = values.filter(v => v < 70).length;
    const highCount = values.filter(v => v > 180).length;
    const inRangeCount = values.filter(v => v >= 70 && v <= 180).length;

    const total = values.length;

    const variance = values.reduce((a, b) => a + Math.pow(b - average, 2), 0) / total;
    const stdDev = Math.sqrt(variance);

    return {
        average: Math.round(average),
        gmi: parseFloat(gmi.toFixed(1)),
        timeInRange: Math.round((inRangeCount / total) * 100),
        timeLow: Math.round((lowCount / total) * 100),
        timeHigh: Math.round((highCount / total) * 100),
        stdDev: Math.round(stdDev),
    };
};

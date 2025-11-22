import type { GlucoseReading } from './dexcom';

export interface HourlyStats {
    hour: number;
    avg: number;
    p15: number;
    p75: number;
    p50: number; // Median
}

export const calculateGMI = (averageGlucose: number): number => {
    // Formula: 3.31 + (0.02392 * avg)
    return parseFloat((3.31 + (0.02392 * averageGlucose)).toFixed(1));
};

export const calculateCV = (stdDev: number, averageGlucose: number): number => {
    if (averageGlucose === 0) return 0;
    return parseFloat(((stdDev / averageGlucose) * 100).toFixed(1));
};

export const calculatePercentile = (values: number[], percentile: number): number => {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const index = (percentile / 100) * (sorted.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index - lower;

    if (upper >= sorted.length) return sorted[lower];
    return sorted[lower] * (1 - weight) + sorted[upper] * weight;
};

export const aggregateByHour = (readings: GlucoseReading[]): HourlyStats[] => {
    const hourlyData: { [key: number]: number[] } = {};

    // Initialize all hours 0-23
    for (let i = 0; i < 24; i++) {
        hourlyData[i] = [];
    }

    // Group readings by hour of day
    readings.forEach(r => {
        const date = new Date(r.ST);
        const hour = date.getHours();
        hourlyData[hour].push(r.Value);
    });

    // Calculate stats for each hour
    return Object.keys(hourlyData).map(hourStr => {
        const hour = parseInt(hourStr, 10);
        const values = hourlyData[hour];

        if (values.length === 0) {
            return { hour, avg: 0, p15: 0, p75: 0, p50: 0 };
        }

        const sum = values.reduce((a, b) => a + b, 0);
        const avg = Math.round(sum / values.length);

        return {
            hour,
            avg,
            p15: calculatePercentile(values, 15),
            p75: calculatePercentile(values, 75),
            p50: calculatePercentile(values, 50)
        };
    });
};

export const calculateTimeInRange = (readings: GlucoseReading[]) => {
    if (readings.length === 0) {
        return {
            veryLow: { value: 0, label: '0%' },
            low: { value: 0, label: '0%' },
            inRange: { value: 0, label: '0%' },
            high: { value: 0, label: '0%' },
            veryHigh: { value: 0, label: '0%' }
        };
    }

    let veryLow = 0; // < 50
    let low = 0; // 50-69
    let inRange = 0; // 70-180
    let high = 0; // 181-250
    let veryHigh = 0; // > 250

    readings.forEach(r => {
        if (r.Value < 50) veryLow++;
        else if (r.Value < 70) low++;
        else if (r.Value <= 180) inRange++;
        else if (r.Value <= 250) high++;
        else veryHigh++;
    });

    const total = readings.length;

    const formatPercent = (count: number) => {
        const pct = (count / total) * 100;
        if (count > 0 && Math.round(pct) === 0) return '<1%';
        return `${Math.round(pct)}%`;
    };

    return {
        veryLow: { value: Math.round((veryLow / total) * 100), label: formatPercent(veryLow) },
        low: { value: Math.round((low / total) * 100), label: formatPercent(low) },
        inRange: { value: Math.round((inRange / total) * 100), label: formatPercent(inRange) },
        high: { value: Math.round((high / total) * 100), label: formatPercent(high) },
        veryHigh: { value: Math.round((veryHigh / total) * 100), label: formatPercent(veryHigh) }
    };
};

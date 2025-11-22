import { addMinutes, format } from 'date-fns';

export interface InsulinReading {
    ST: string; // Timestamp
    carbs: number;
    insulin: number;
}

export interface GlucoseReading {
    WT: string; // System time
    ST: string; // Display time
    DT: string; // System time (again?) usually similar to WT
    Value: number;
    Trend: string; // Arrow direction
}

export const fetchGlucoseValues = async (token: string, startDate: Date, endDate: Date): Promise<GlucoseReading[]> => {
    // In a real app, this would call the Dexcom API.
    // For now, we'll simulate an API call if the token is "DEMO".
    if (token === 'DEMO') {
        // Simulate a 5-second loading delay
        await new Promise(resolve => setTimeout(resolve, 5000));
        return mockGlucoseValues(startDate, endDate);
    }

    // Real API call
    try {
        const response = await fetch(`https://api.dexcom.com/v2/users/self/egvs?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error(`Dexcom API Error: ${response.statusText}`);
        }

        const data = await response.json();

        // Map Dexcom API response to our internal GlucoseReading format
        // The API returns keys like systemTime, value, trend, etc.
        return data.egvs.map((record: any) => ({
            WT: record.systemTime,
            ST: record.displayTime,
            DT: record.systemTime, // Using systemTime for DT as fallback
            Value: record.value,
            Trend: record.trend || "Unknown"
        }));
    } catch (error) {
        console.error("Error fetching Dexcom data:", error);
        throw error;
    }
};

export const mockGlucoseValues = (startDate: Date, endDate: Date): GlucoseReading[] => {
    const readings: GlucoseReading[] = [];
    let currentTime = startDate;
    let currentValue = 120;

    while (currentTime <= endDate) {
        // Simulate some random fluctuation
        const change = Math.floor(Math.random() * 10) - 4; // -4 to +5
        currentValue += change;

        // Keep within realistic bounds
        if (currentValue < 40) currentValue = 40;
        if (currentValue > 400) currentValue = 400;

        readings.push({
            WT: format(currentTime, "yyyy-MM-dd'T'HH:mm:ss"),
            ST: format(currentTime, "yyyy-MM-dd'T'HH:mm:ss"),
            DT: format(currentTime, "yyyy-MM-dd'T'HH:mm:ss"),
            Value: currentValue,
            Trend: "Flat" // Simplified
        });

        currentTime = addMinutes(currentTime, 5);
    }

    return readings;
};

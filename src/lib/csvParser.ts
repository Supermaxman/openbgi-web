import Papa from 'papaparse';
import type { GlucoseReading, InsulinReading } from './dexcom';

interface DexcomRow {
    "Timestamp (YYYY-MM-DDThh:mm:ss)": string;
    "Event Type": string;
    "Glucose Value (mg/dL)": string;
    [key: string]: string; // Allow other columns
}

interface InsulinRow {
    "Timestamp": string;
    "Carbs Input (g)": string;
    "Insulin Delivered (U)": string;
    [key: string]: string;
}

export const parseDexcomCSV = (file: File): Promise<GlucoseReading[]> => {
    return new Promise((resolve, reject) => {
        Papa.parse<DexcomRow>(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                try {
                    const readings: GlucoseReading[] = [];

                    results.data.forEach((row) => {
                        // Filter for EGV (Estimated Glucose Value) events
                        if (row["Event Type"] === "EGV") {
                            const timestamp = row["Timestamp (YYYY-MM-DDThh:mm:ss)"];
                            const valueStr = row["Glucose Value (mg/dL)"];

                            if (timestamp && valueStr) {
                                const value = parseInt(valueStr, 10);
                                if (!isNaN(value)) {
                                    readings.push({
                                        WT: timestamp, // Use same timestamp for all time fields for now
                                        ST: timestamp,
                                        DT: timestamp,
                                        Value: value,
                                        Trend: "Unknown" // CSV doesn't seem to have trend arrows easily accessible in this format
                                    });
                                }
                            }
                        }
                    });

                    // Sort by time (ascending)
                    readings.sort((a, b) => new Date(a.ST).getTime() - new Date(b.ST).getTime());

                    resolve(readings);
                } catch (error) {
                    reject(new Error("Failed to parse Dexcom data from CSV."));
                }
            },
            error: (error) => {
                reject(new Error(`CSV Parsing Error: ${error.message}`));
            }
        });
    });
};

export const parseInsulinCSV = (file: File): Promise<InsulinReading[]> => {
    return new Promise((resolve, reject) => {
        // Read file as text first to skip the first line
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            if (!text) {
                reject(new Error("Empty file"));
                return;
            }

            // Skip the first line (which might be metadata or empty)
            // The user said "tail -n +2", so we remove the first line.
            const lines = text.split('\n');
            const csvContent = lines.slice(1).join('\n');

            Papa.parse<InsulinRow>(csvContent, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    try {
                        const readings: InsulinReading[] = [];

                        results.data.forEach((row) => {
                            const timestamp = row["Timestamp"];
                            const carbsStr = row["Carbs Input (g)"];
                            const insulinStr = row["Insulin Delivered (U)"];

                            if (timestamp) {
                                const carbs = carbsStr ? parseFloat(carbsStr) : 0;
                                const insulin = insulinStr ? parseFloat(insulinStr) : 0;

                                // Keep row if it has carbs OR insulin
                                if ((!isNaN(carbs) && carbs > 0) || (!isNaN(insulin) && insulin > 0)) {
                                    readings.push({
                                        ST: timestamp,
                                        carbs: isNaN(carbs) ? 0 : carbs,
                                        insulin: isNaN(insulin) ? 0 : insulin
                                    });
                                }
                            }
                        });

                        // Sort by time (ascending)
                        readings.sort((a, b) => new Date(a.ST).getTime() - new Date(b.ST).getTime());

                        resolve(readings);
                    } catch (error) {
                        reject(new Error("Failed to parse Insulin data from CSV."));
                    }
                },
                error: (error: Error) => {
                    reject(new Error(`CSV Parsing Error: ${error.message}`));
                }
            });
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsText(file);
    });
};

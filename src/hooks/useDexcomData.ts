import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { GlucoseReading, InsulinReading } from '../lib/dexcom';
import { parseDexcomCSV, parseInsulinCSV } from '../lib/csvParser';

export const useDexcomData = () => {
    const queryClient = useQueryClient();
    const [fileName, setFileName] = useState<string | null>(null);
    const [insulinFileName, setInsulinFileName] = useState<string | null>(null);

    // Glucose Data Query
    const { data: glucoseData = [], isLoading: glucoseLoading, error: glucoseError } = useQuery({
        queryKey: ['dexcomData'],
        queryFn: () => Promise.resolve([] as GlucoseReading[]), // Initial empty state
        staleTime: Infinity,
    });

    // Insulin Data Query
    const { data: insulinData = [], isLoading: insulinLoading, error: insulinError } = useQuery({
        queryKey: ['insulinData'],
        queryFn: () => Promise.resolve([] as InsulinReading[]), // Initial empty state
        staleTime: Infinity,
    });

    const loading = glucoseLoading || insulinLoading;
    const error = glucoseError ? (glucoseError as Error).message : insulinError ? (insulinError as Error).message : null;

    const uploadFile = async (file: File): Promise<'glucose' | 'insulin' | null> => {
        // Simple heuristic to detect file type
        // Read first few lines to check headers
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const text = e.target?.result as string;
                if (!text) {
                    resolve(null);
                    return;
                }

                const firstLines = text.slice(0, 500); // Read enough to see headers

                try {
                    console.log("First lines:", firstLines.substring(0, 100));

                    // More robust detection
                    const isInsulinFile = firstLines.includes('Insulin Delivered') || firstLines.includes('Carbs Input');
                    const isDexcomFile = firstLines.includes('Glucose Value') || firstLines.includes('Event Type');

                    if (isInsulinFile && !isDexcomFile) {
                        console.log("Detected Insulin CSV");
                        // Likely Insulin CSV
                        setInsulinFileName(file.name);
                        // Artificial delay for UX
                        // await new Promise(r => setTimeout(r, 1000));
                        const data = await parseInsulinCSV(file);
                        console.log("Parsed Insulin Data:", data.length);
                        queryClient.setQueryData(['insulinData'], data);
                        resolve('insulin');
                    } else {
                        // Default to Dexcom if unsure or if it has Dexcom headers
                        console.log("Detected Dexcom CSV");
                        setFileName(file.name);
                        // Artificial delay for UX
                        // await new Promise(r => setTimeout(r, 1000));
                        const data = await parseDexcomCSV(file);
                        console.log("Parsed Dexcom Data:", data.length);
                        queryClient.setQueryData(['dexcomData'], data);
                        resolve('glucose');
                    }
                } catch (err) {
                    console.error("Upload error:", err);
                    reject(err);
                }
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
        });
    };

    const clearData = () => {
        queryClient.setQueryData(['dexcomData'], []);
        queryClient.setQueryData(['insulinData'], []);
        setFileName(null);
        setInsulinFileName(null);
    };

    return {
        data: glucoseData,
        insulinData,
        loading,
        error,
        fileName,
        insulinFileName,
        uploadFile,
        clearData
    };
};

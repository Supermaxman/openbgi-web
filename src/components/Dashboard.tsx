import React, { useMemo, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GlucoseChart } from './GlucoseChart';
import { TimeInRangeChart } from './TimeInRangeChart';
import { HourlyProfileChart } from './HourlyProfileChart';
import { type GlucoseReading, type InsulinReading } from '@/lib/dexcom';
import {
    calculateGMI,
    calculateCV,
    aggregateByHour,
    calculateTimeInRange
} from '@/lib/stats';
import { Activity, BarChart2, TrendingUp, Calendar } from 'lucide-react';
import { format, parseISO, startOfDay, endOfDay, isWithinInterval } from 'date-fns';

interface DashboardProps {
    data: GlucoseReading[];
    insulinData: InsulinReading[];
    isDarkMode: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ data, insulinData, isDarkMode }) => {
    // Extract unique dates from data
    const availableDates = useMemo(() => {
        const dates = new Set<string>();
        data.forEach(d => {
            dates.add(format(parseISO(d.ST), 'yyyy-MM-dd'));
        });
        return Array.from(dates).sort((a, b) => b.localeCompare(a)); // Descending
    }, [data]);

    // State for selected date
    const [selectedDate, setSelectedDate] = useState<string>('');

    // Initialize selectedDate with the most recent date when data changes
    useEffect(() => {
        if (availableDates.length > 0 && !selectedDate) {
            setSelectedDate(availableDates[0]);
        }
    }, [availableDates, selectedDate]);

    // Filter data for the selected date
    const dailyTrendData = useMemo(() => {
        if (!selectedDate) return { glucose: [], insulin: [] };
        const start = startOfDay(parseISO(selectedDate));
        const end = endOfDay(parseISO(selectedDate));

        const glucose = data.filter(d =>
            isWithinInterval(parseISO(d.ST), { start, end })
        ).sort((a, b) => new Date(a.ST).getTime() - new Date(b.ST).getTime());

        const insulin = insulinData.filter(d =>
            isWithinInterval(parseISO(d.ST), { start, end })
        ).sort((a, b) => new Date(a.ST).getTime() - new Date(b.ST).getTime());

        return { glucose, insulin };
    }, [data, insulinData, selectedDate]);

    const stats = useMemo(() => {
        if (data.length === 0) return null;

        const values = data.map(d => d.Value);
        const sum = values.reduce((a, b) => a + b, 0);
        const avg = Math.round(sum / values.length);

        // Standard Deviation
        const squareDiffs = values.map(value => Math.pow(value - avg, 2));
        const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / values.length;
        const stdDev = Math.round(Math.sqrt(avgSquareDiff));

        return {
            avg,
            gmi: calculateGMI(avg),
            stdDev,
            cv: calculateCV(stdDev, avg),
            timeInRange: calculateTimeInRange(data),
            hourlyProfile: aggregateByHour(data)
        };
    }, [data]);

    if (!stats) return null;

    return (
        <div className="space-y-8">
            {/* Top Row: 3 Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Card 1: Average & GMI */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                            <Activity className="h-5 w-5" />
                            Glucose Metrics
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4 h-full">
                            <div className="flex flex-col justify-between h-full">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Average Glucose</p>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-bold text-gray-900 dark:text-white">{stats.avg}</span>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">mg/dL</span>
                                </div>
                            </div>
                            <div className="flex flex-col justify-between h-full">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">GMI</p>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-bold text-gray-900 dark:text-white">{stats.gmi}</span>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">%</span>
                                </div>
                            </div>
                            <div className="mt-4 flex flex-col justify-between h-full">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Standard Deviation</p>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-bold text-gray-900 dark:text-white">{stats.stdDev}</span>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">mg/dL</span>
                                </div>
                            </div>
                            <div className="mt-4 flex flex-col justify-between h-full">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Coefficient of Variation</p>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-bold text-gray-900 dark:text-white">{stats.cv}</span>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">%</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Card 2: Time in Range */}
                <Card className="md:col-span-1">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                            <BarChart2 className="h-5 w-5" />
                            Time in Range
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="h-[200px]">
                        <TimeInRangeChart data={stats.timeInRange} />
                    </CardContent>
                    <div className="px-6 pb-4">
                        <p className="text-xs text-gray-500 dark:text-gray-400">Target Range: 70-180 mg/dL</p>
                    </div>
                </Card>

                {/* Card 3: Sensor Usage (Placeholder/Minimal for now as per request to ignore calibrations) */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                            <TrendingUp className="h-5 w-5" />
                            Data Summary
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Readings</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.length.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Days of Data</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {Math.ceil((new Date(data[data.length - 1].ST).getTime() - new Date(data[0].ST).getTime()) / (1000 * 60 * 60 * 24)) || 1}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Hourly Profile Graph */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-semibold text-gray-700 dark:text-gray-300">Hourly Profile (Average & Variation)</CardTitle>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Average glucose (line) and 15th-75th percentile range (shaded area) by hour of day.
                    </p>
                </CardHeader>
                <CardContent>
                    <HourlyProfileChart data={stats.hourlyProfile} isDarkMode={isDarkMode} />
                </CardContent>
            </Card>

            {/* Daily Trend Graph with Date Picker */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg font-semibold text-gray-700 dark:text-gray-300">Daily Trend</CardTitle>
                    <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                        <select
                            className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm rounded-md focus:ring-blue-500 focus:border-blue-500 block p-2"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        >
                            {availableDates.map(date => (
                                <option key={date} value={date}>
                                    {format(parseISO(date), 'MMM d, yyyy')}
                                </option>
                            ))}
                        </select>
                    </div>
                </CardHeader>
                <CardContent>
                    {dailyTrendData.glucose.length > 0 ? (
                        <GlucoseChart
                            data={dailyTrendData.glucose}
                            insulinData={dailyTrendData.insulin}
                            isDarkMode={isDarkMode}
                        />
                    ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-500 dark:text-gray-400">
                            No data for selected date
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

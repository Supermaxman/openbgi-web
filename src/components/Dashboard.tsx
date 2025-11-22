import React, { useMemo } from 'react';
import { type GlucoseReading, type InsulinReading } from '@/lib/dexcom';
import {
    calculateGMI,
    calculateCV,
    aggregateByHour,
    calculateTimeInRange
} from '@/lib/stats';
import { GlucoseMetricsCard } from './dashboard/GlucoseMetricsCard';
import { TimeInRangeCard } from './dashboard/TimeInRangeCard';
import { DataSummaryCard } from './dashboard/DataSummaryCard';
import { HourlyProfileCard } from './dashboard/HourlyProfileCard';
import { DailyTrendCard } from './dashboard/DailyTrendCard';

interface DashboardProps {
    data: GlucoseReading[];
    insulinData: InsulinReading[];
    isDarkMode: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ data, insulinData, isDarkMode }) => {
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
                <GlucoseMetricsCard stats={stats} />
                <TimeInRangeCard data={stats.timeInRange} />
                <DataSummaryCard data={data} />
            </div>

            {/* Hourly Profile Graph */}
            <HourlyProfileCard data={stats.hourlyProfile} isDarkMode={isDarkMode} />

            {/* Daily Trend Graph with Date Picker */}
            <DailyTrendCard data={data} insulinData={insulinData} isDarkMode={isDarkMode} />
        </div>
    );
};

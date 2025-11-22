import React from 'react';
import {
    ComposedChart,
    Line,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine
} from 'recharts';
import type { HourlyStats } from '../lib/stats';

interface HourlyProfileChartProps {
    data: HourlyStats[];
    isDarkMode: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded shadow-lg min-w-[150px]">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                    {label === 0 ? '12am' : label === 12 ? '12pm' : label > 12 ? `${label - 12}pm` : `${label}am`}
                </p>
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-gray-400 opacity-50"></div>
                            <span className="text-gray-500 dark:text-gray-400">75th Percentile</span>
                        </div>
                        <span className="font-medium text-gray-700 dark:text-gray-300">{Math.round(data.p75)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-black dark:bg-white"></div>
                            <span className="font-medium text-gray-900 dark:text-white">Median</span>
                        </div>
                        <span className="font-bold text-gray-900 dark:text-white">{data.p50}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-gray-400 opacity-50"></div>
                            <span className="text-gray-500 dark:text-gray-400">15th Percentile</span>
                        </div>
                        <span className="font-medium text-gray-700 dark:text-gray-300">{Math.round(data.p15)}</span>
                    </div>
                </div>
            </div>
        );
    }
    return null;
};

export const HourlyProfileChart: React.FC<HourlyProfileChartProps> = ({ data, isDarkMode }) => {
    const axisColor = isDarkMode ? "#9ca3af" : "#9ca3af";
    const gridColor = isDarkMode ? "#374151" : "#e5e7eb";
    const lineColor = isDarkMode ? "#ffffff" : "#000000";
    const areaColor = isDarkMode ? "#6b7280" : "#9ca3af";

    // Transform data for Area chart (range)
    // We need to construct the range as [min, max] for the area
    const chartData = data.map(d => ({
        ...d,
        range: [d.p15, d.p75]
    }));

    // Calculate dynamic Y-axis max
    // Max of 250 or the highest 75th percentile value
    const maxY = Math.max(250, ...data.map(d => d.p75));

    return (
        <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                    data={chartData}
                    margin={{
                        top: 20,
                        right: 30,
                        left: 0,
                        bottom: 20,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />

                    <XAxis
                        dataKey="hour"
                        type="number"
                        domain={[0, 23]}
                        ticks={[0, 3, 6, 9, 12, 15, 18, 21, 23]}
                        tickFormatter={(hour) => {
                            if (hour === 0) return '12am';
                            if (hour === 12) return '12pm';
                            return hour > 12 ? `${hour - 12}pm` : `${hour}am`;
                        }}
                        stroke={axisColor}
                        tick={{ fontSize: 12 }}
                    />

                    <YAxis
                        domain={[40, maxY]}
                        ticks={[50, 100, 150, 200, 250, 300, 350, 400].filter(t => t <= maxY)}
                        stroke={axisColor}
                        tick={{ fontSize: 12 }}
                    />

                    <Tooltip content={<CustomTooltip />} />

                    {/* Target Range Lines - Solid and Wider */}
                    <ReferenceLine y={180} stroke="#f59e0b" strokeWidth={2} label={{ position: 'right', value: '180', fill: '#f59e0b', fontSize: 12, fontWeight: 'bold' }} />
                    <ReferenceLine y={70} stroke="#ef4444" strokeWidth={2} label={{ position: 'right', value: '70', fill: '#ef4444', fontSize: 12, fontWeight: 'bold' }} />

                    {/* Variation Cloud (15th - 75th percentile) */}
                    <Area
                        type="monotone"
                        dataKey="range"
                        stroke="none"
                        fill={areaColor}
                        fillOpacity={0.2}
                    />

                    {/* Median Line */}
                    <Line
                        type="monotone"
                        dataKey="p50"
                        stroke={lineColor}
                        strokeWidth={2}
                        dot={{ r: 3, fill: lineColor, strokeWidth: 0 }}
                        activeDot={{ r: 6 }}
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
};

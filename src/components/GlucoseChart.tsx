import React from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceArea,
    ReferenceLine
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { type GlucoseReading, type InsulinReading } from '@/lib/dexcom';

interface GlucoseChartProps {
    data: GlucoseReading[];
    insulinData?: InsulinReading[];
    isDarkMode: boolean;
}

export const GlucoseChart: React.FC<GlucoseChartProps> = ({ data, insulinData = [], isDarkMode }) => {
    const gridColor = isDarkMode ? '#374151' : '#e5e7eb';
    const axisColor = isDarkMode ? '#9ca3af' : '#6b7280';
    const tooltipBg = isDarkMode ? '#1f2937' : '#ffffff';
    const tooltipText = isDarkMode ? '#f3f4f6' : '#111827';

    // Colors from TimeInRangeChart
    const colors = {
        veryHigh: '#f97316', // orange-500
        high: '#facc15',     // yellow-400
        inRange: '#22c55e',  // green-500
        low: '#ef4444',      // red-500
        veryLow: '#7f1d1d',  // red-900
    };

    // Calculate dynamic max Y value
    const maxDataValue = Math.max(...data.map(d => d.Value));
    const maxY = Math.max(300, Math.ceil(maxDataValue / 50) * 50);

    // Prepare data with numeric timestamps for X-axis
    const chartData = data.map(d => ({
        ...d,
        timestamp: new Date(d.ST).getTime()
    }));

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const reading = payload[0].payload;

            // Handle Insulin/Carb Tooltip (Custom payload structure)
            if (reading.type === 'insulin' || reading.type === 'carbs') {
                return (
                    <div className="p-3 border rounded-lg shadow-lg" style={{ backgroundColor: tooltipBg, borderColor: gridColor }}>
                        <p className="text-sm font-medium mb-1" style={{ color: tooltipText }}>
                            {format(new Date(reading.timestamp), 'h:mm a')}
                        </p>
                        <div className="flex items-center gap-2">
                            <span className="text-lg font-bold" style={{ color: reading.type === 'insulin' ? '#22c55e' : '#3b82f6' }}>
                                {reading.realValue !== undefined ? reading.realValue : reading.value}
                            </span>
                            <span className="text-xs text-gray-500">{reading.type === 'insulin' ? 'Units' : 'g Carbs'}</span>
                        </div>
                    </div>
                );
            }

            // Handle Glucose Tooltip
            if (reading.Value !== undefined) {
                let dotColor = colors.inRange;
                if (reading.Value > 250) dotColor = colors.veryHigh;
                else if (reading.Value > 180) dotColor = colors.high;
                else if (reading.Value < 50) dotColor = colors.veryLow;
                else if (reading.Value < 70) dotColor = colors.low;

                return (
                    <div className="p-3 border rounded-lg shadow-lg" style={{ backgroundColor: tooltipBg, borderColor: gridColor }}>
                        <p className="text-sm font-medium mb-1" style={{ color: tooltipText }}>
                            {format(parseISO(reading.ST), 'h:mm a')}
                        </p>
                        <div className="flex items-center gap-2">
                            <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: dotColor }}
                            />
                            <span className="text-lg font-bold" style={{ color: tooltipText }}>
                                {reading.Value}
                            </span>
                            <span className="text-xs text-gray-500">mg/dL</span>
                        </div>
                    </div>
                );
            }
        }
        return null;
    };

    // Domain for X axis (min/max time of the day)
    // Assuming data is for a single day, or we just take min/max of data
    // const minTime = chartData.length > 0 ? chartData[0].timestamp : 0;
    // const maxTime = chartData.length > 0 ? chartData[chartData.length - 1].timestamp : 0;

    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    margin={{
                        top: 100, // Significantly increased top margin for markers above chart
                        right: 30,
                        left: 0,
                        bottom: 20,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />

                    {/* Background Ranges */}
                    <ReferenceArea y1={250} y2={maxY} fill={colors.veryHigh} fillOpacity={0.1} />
                    <ReferenceArea y1={181} y2={250} fill={colors.high} fillOpacity={0.1} />
                    <ReferenceArea y1={70} y2={180} fill={colors.inRange} fillOpacity={0.1} />
                    <ReferenceArea y1={50} y2={69} fill={colors.low} fillOpacity={0.1} />
                    <ReferenceArea y1={35} y2={49} fill={colors.veryLow} fillOpacity={0.3} />

                    <XAxis
                        dataKey="timestamp"
                        type="number"
                        domain={['dataMin', 'dataMax']}
                        tickFormatter={(time) => format(new Date(time), 'h a')}
                        interval="preserveStartEnd"
                        stroke={axisColor}
                        tick={{ fontSize: 12 }}
                        scale="time"
                        allowDataOverflow={false}
                    />
                    <YAxis
                        domain={[35, maxY]}
                        ticks={[50, 100, 150, 200, 250, 300, 350, 400].filter(t => t <= maxY)}
                        stroke={axisColor}
                        tick={{ fontSize: 12 }}
                        allowDataOverflow={true}
                    />
                    <Tooltip content={<CustomTooltip />} />

                    <Line
                        data={chartData}
                        type="monotone"
                        dataKey="Value"
                        stroke={isDarkMode ? '#ffffff' : '#000000'}
                        strokeWidth={2}
                        dot={{ r: 2, fill: isDarkMode ? '#ffffff' : '#000000' }}
                        activeDot={{ r: 6 }}
                        isAnimationActive={false}
                    />

                    {/* Unified Vertical Lines (Blue for Carbs/Both, Green for Insulin Only) */}
                    {insulinData.map((d, i) => {
                        let strokeColor = null;
                        if (d.carbs > 0) strokeColor = '#3b82f6'; // Blue takes precedence
                        else if (d.insulin > 0) strokeColor = '#22c55e'; // Green if only insulin

                        if (!strokeColor) return null;

                        return (
                            <ReferenceLine
                                key={`vline-${i}`}
                                x={new Date(d.ST).getTime()}
                                stroke={strokeColor}
                                strokeDasharray="3 3"
                                strokeOpacity={0.5}
                            />
                        );
                    })}

                    {/* Carbs Markers (Blue Arrow Up + Label) */}
                    {insulinData.filter(d => d.carbs > 0).map((d, i) => (
                        <React.Fragment key={`carb-group-${i}`}>
                            {/* Arrow Marker - Positioned above chart */}
                            <ReferenceLine
                                x={new Date(d.ST).getTime()}
                                stroke="transparent"
                                label={{
                                    value: '▲',
                                    position: 'top',
                                    fill: '#3b82f6', // Blue
                                    fontSize: 18,
                                    dy: -25 // Closer to chart top
                                }}
                            />
                            {/* Label Below Arrow */}
                            <ReferenceLine
                                x={new Date(d.ST).getTime()}
                                stroke="transparent"
                                label={{
                                    value: `${d.carbs}g`,
                                    position: 'top',
                                    fill: '#3b82f6',
                                    fontSize: 12,
                                    dy: -10 // Below the arrow
                                }}
                            />
                        </React.Fragment>
                    ))}

                    {/* Insulin Markers (Green Arrow Down + Label) */}
                    {insulinData.filter(d => d.insulin > 0).map((d, i) => (
                        <React.Fragment key={`ins-group-${i}`}>
                            {/* Arrow Marker - Positioned above chart, higher than carbs */}
                            <ReferenceLine
                                x={new Date(d.ST).getTime()}
                                stroke="transparent"
                                label={{
                                    value: '▼',
                                    position: 'top',
                                    fill: '#22c55e', // Green
                                    fontSize: 18,
                                    dy: -43 // Just above Blue arrow ("touching tips")
                                }}
                            />
                            {/* Label Above Arrow */}
                            <ReferenceLine
                                x={new Date(d.ST).getTime()}
                                stroke="transparent"
                                label={{
                                    value: `${d.insulin}u`,
                                    position: 'top',
                                    fill: '#22c55e',
                                    fontSize: 12,
                                    dy: -58 // Above the arrow
                                }}
                            />
                        </React.Fragment>
                    ))}

                    {/* Invisible lines for Tooltip Triggers */}
                    {/* NOTE: We set 'value' to maxY (or a safe value within range) to prevent Y-axis from expanding to 0. 
                        The actual value to display is passed in the object properties. */}
                    {insulinData.filter(d => d.carbs > 0).map((d, i) => (
                        <Line
                            key={`carb-trigger-${i}`}
                            data={[{ timestamp: new Date(d.ST).getTime(), value: maxY, realValue: d.carbs, type: 'carbs' }]}
                            dataKey="value"
                            stroke="transparent"
                            dot={{ r: 8, fill: 'transparent', stroke: 'transparent' }}
                            activeDot={{ r: 8, fill: '#3b82f6', stroke: 'transparent', opacity: 0.5 }}
                            isAnimationActive={false}
                        />
                    ))}
                    {insulinData.filter(d => d.insulin > 0).map((d, i) => (
                        <Line
                            key={`ins-trigger-${i}`}
                            data={[{ timestamp: new Date(d.ST).getTime(), value: maxY, realValue: d.insulin, type: 'insulin' }]}
                            dataKey="value"
                            stroke="transparent"
                            dot={{ r: 8, fill: 'transparent', stroke: 'transparent' }}
                            activeDot={{ r: 8, fill: '#22c55e', stroke: 'transparent', opacity: 0.5 }}
                            isAnimationActive={false}
                        />
                    ))}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

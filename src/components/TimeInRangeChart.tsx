import React from 'react';

interface TimeInRangeProps {
    data: {
        veryLow: { value: number; label: string };
        low: { value: number; label: string };
        inRange: { value: number; label: string };
        high: { value: number; label: string };
        veryHigh: { value: number; label: string };
    };
}

export const TimeInRangeChart: React.FC<TimeInRangeProps> = ({ data }) => {
    return (
        <div className="flex flex-row h-full items-center gap-6">
            {/* Stacked Bar */}
            <div className="h-full w-16 bg-gray-100 dark:bg-gray-800 rounded-md overflow-hidden flex flex-col-reverse relative">
                {/* Very Low (<50) - Dark Red */}
                <div
                    style={{ height: `${data.veryLow.value}%` }}
                    className="w-full bg-red-900 transition-all duration-500"
                    title={`Very Low: ${data.veryLow.label}`}
                />
                {/* Low (50-69) - Red */}
                <div
                    style={{ height: `${data.low.value}%` }}
                    className="w-full bg-red-500 transition-all duration-500"
                    title={`Low: ${data.low.label}`}
                />
                {/* In Range (70-180) - Green */}
                <div
                    style={{ height: `${data.inRange.value}%` }}
                    className="w-full bg-green-500 transition-all duration-500"
                    title={`In Range: ${data.inRange.label}`}
                />
                {/* High (181-250) - Yellow */}
                <div
                    style={{ height: `${data.high.value}%` }}
                    className="w-full bg-yellow-400 transition-all duration-500"
                    title={`High: ${data.high.label}`}
                />
                {/* Very High (>250) - Orange */}
                <div
                    style={{ height: `${data.veryHigh.value}%` }}
                    className="w-full bg-orange-500 transition-all duration-500"
                    title={`Very High: ${data.veryHigh.label}`}
                />
            </div>

            {/* Legend */}
            <div className="flex flex-col justify-center space-y-2 flex-1">
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-orange-500"></div>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{data.veryHigh.label} Very High</span>
                    <span className="text-[10px] text-gray-400 ml-auto">&gt;250</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{data.high.label} High</span>
                    <span className="text-[10px] text-gray-400 ml-auto">181-250</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{data.inRange.label} In Range</span>
                    <span className="text-[10px] text-gray-400 ml-auto">70-180</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{data.low.label} Low</span>
                    <span className="text-[10px] text-gray-400 ml-auto">50-69</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-900"></div>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{data.veryLow.label} Very Low</span>
                    <span className="text-[10px] text-gray-400 ml-auto">&lt;50</span>
                </div>
            </div>
        </div>
    );
};

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart2 } from 'lucide-react';
import { TimeInRangeChart } from '@/components/TimeInRangeChart';

export interface TimeInRangeCardProps {
    data: {
        veryLow: { value: number; label: string };
        low: { value: number; label: string };
        inRange: { value: number; label: string };
        high: { value: number; label: string };
        veryHigh: { value: number; label: string };
    };
}

export function TimeInRangeCard({ data }: TimeInRangeCardProps) {
    return (
        <Card className="md:col-span-1">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <BarChart2 className="h-5 w-5" />
                    Time in Range
                </CardTitle>
            </CardHeader>
            <CardContent className="h-[200px]">
                <TimeInRangeChart data={data} />
            </CardContent>
            <div className="px-6 pb-4">
                <p className="text-xs text-gray-500 dark:text-gray-400">Target Range: 70-180 mg/dL</p>
            </div>
        </Card>
    );
}

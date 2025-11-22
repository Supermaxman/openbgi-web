import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { type GlucoseReading } from '@/lib/dexcom';

export interface DataSummaryCardProps {
    data: GlucoseReading[];
}

export function DataSummaryCard({ data }: DataSummaryCardProps) {
    const daysOfData = data.length > 0
        ? Math.ceil((new Date(data[data.length - 1].ST).getTime() - new Date(data[0].ST).getTime()) / (1000 * 60 * 60 * 24)) || 1
        : 0;

    return (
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
                            {daysOfData}
                        </p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

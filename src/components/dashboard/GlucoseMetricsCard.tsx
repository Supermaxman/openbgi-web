import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity } from 'lucide-react';

export interface GlucoseMetricsCardProps {
    stats: {
        avg: number;
        gmi: number;
        stdDev: number;
        cv: number;
    };
}

export function GlucoseMetricsCard({ stats }: GlucoseMetricsCardProps) {
    return (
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
    );
}

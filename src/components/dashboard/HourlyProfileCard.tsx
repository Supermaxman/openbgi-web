import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HourlyProfileChart } from '@/components/HourlyProfileChart';
import type { HourlyStats } from '@/lib/stats';

export interface HourlyProfileCardProps {
    data: HourlyStats[];
    isDarkMode: boolean;
}

export function HourlyProfileCard({ data, isDarkMode }: HourlyProfileCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-700 dark:text-gray-300">Hourly Profile (Average & Variation)</CardTitle>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Average glucose (line) and 15th-75th percentile range (shaded area) by hour of day.
                </p>
            </CardHeader>
            <CardContent>
                <HourlyProfileChart data={data} isDarkMode={isDarkMode} />
            </CardContent>
        </Card>
    );
}

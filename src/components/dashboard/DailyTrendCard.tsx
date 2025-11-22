import { useMemo, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from 'lucide-react';
import { GlucoseChart } from '@/components/GlucoseChart';
import { type GlucoseReading, type InsulinReading } from '@/lib/dexcom';
import { format, parseISO, startOfDay, endOfDay, isWithinInterval } from 'date-fns';

export interface DailyTrendCardProps {
    data: GlucoseReading[];
    insulinData: InsulinReading[];
    isDarkMode: boolean;
}

export function DailyTrendCard({ data, insulinData, isDarkMode }: DailyTrendCardProps) {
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

    return (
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
    );
}

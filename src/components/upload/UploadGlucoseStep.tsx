import React, { useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload } from 'lucide-react';

export interface UploadGlucoseStepProps {
    onUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
    error: string | null;
}

export function UploadGlucoseStep({ onUpload, error }: UploadGlucoseStepProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">Step 1: Upload Glucose Data</CardTitle>
                    <p className="text-center text-muted-foreground">
                        Upload your Dexcom export CSV file
                    </p>
                </CardHeader>
                <CardContent>
                    <div
                        className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 text-center hover:border-blue-500 dark:hover:border-blue-400 transition-colors cursor-pointer bg-gray-50 dark:bg-gray-900"
                        onClick={handleUploadClick}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={onUpload}
                            accept=".csv"
                            className="hidden"
                        />
                        <div className="flex flex-col items-center gap-4">
                            <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                                <Upload className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">Click to upload CSV</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">or drag and drop</p>
                            </div>
                        </div>
                    </div>
                    {error && (
                        <div className="mt-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded-r-md">
                            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

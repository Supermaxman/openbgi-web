import React, { useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload } from 'lucide-react';

export interface UploadInsulinStepProps {
    onUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
    onSkip: () => void;
    error: string | null;
}

export function UploadInsulinStep({ onUpload, onSkip, error }: UploadInsulinStepProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">Step 2: Upload Insulin Data</CardTitle>
                    <p className="text-center text-muted-foreground">
                        Upload your Glooko insulin CSV file (Optional)
                    </p>
                </CardHeader>
                <CardContent>
                    <div
                        className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 text-center hover:border-purple-500 dark:hover:border-purple-400 transition-colors cursor-pointer bg-gray-50 dark:bg-gray-900"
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
                            <div className="p-4 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                                <Upload className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">Click to upload Insulin CSV</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">or drag and drop</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-center">
                        <button
                            onClick={onSkip}
                            className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 underline"
                        >
                            Skip this step
                        </button>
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

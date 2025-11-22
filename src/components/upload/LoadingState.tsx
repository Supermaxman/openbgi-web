import { FileText } from 'lucide-react';

export interface LoadingStateProps {
    fileName: string | null;
    insulinFileName: string | null;
}

export function LoadingState({ fileName, insulinFileName }: LoadingStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="relative">
                <FileText className="h-16 w-16 text-blue-500 animate-pulse" />
                <div className="absolute -bottom-2 -right-2">
                    <div className="h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
            </div>
            <div className="text-center">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Parsing CSV...</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    {fileName || insulinFileName || "Processing file"}
                </p>
            </div>
        </div>
    );
}

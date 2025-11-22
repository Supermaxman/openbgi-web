import { FileText, Trash2 } from 'lucide-react';

export interface DataStatusBannerProps {
    fileName: string | null;
    insulinFileName: string | null;
    onClearData: () => void;
}

export function DataStatusBanner({ fileName, insulinFileName, onClearData }: DataStatusBannerProps) {
    return (
        <div className="flex justify-between items-center bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
                <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-full">
                    <FileText className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                    <p className="font-medium text-gray-900 dark:text-white">Data Loaded</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {fileName && <span>Glucose: {fileName}</span>}
                        {fileName && insulinFileName && <span className="mx-2">•</span>}
                        {insulinFileName && <span>Insulin: {insulinFileName}</span>}
                    </p>
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    onClick={onClearData}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                    title="Clear Data"
                >
                    <Trash2 className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
}

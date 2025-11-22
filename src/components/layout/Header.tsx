import { Droplets, Moon, Sun, Trash2 } from 'lucide-react';

export interface HeaderProps {
    theme: string;
    toggleTheme: () => void;
    hasData: boolean;
    onClearData: () => void;
}

export function Header({ theme, toggleTheme, hasData, onClearData }: HeaderProps) {
    return (
        <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-2 rounded-lg">
                        <Droplets className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">OpenBG Intelligence</h1>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={toggleTheme}
                        className="p-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        title="Toggle Theme"
                    >
                        {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                    </button>

                    {hasData && (
                        <button
                            onClick={onClearData}
                            className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                        >
                            <Trash2 className="h-4 w-4" />
                            Clear Data
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}

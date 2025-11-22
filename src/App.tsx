import React, { useRef, useState } from 'react';
import { useDexcomData } from './hooks/useDexcomData';
import { useTheme } from './hooks/useTheme';
import { Dashboard } from './components/Dashboard';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Droplets, Upload, Moon, Sun, FileText, Trash2 } from 'lucide-react';

function App() {
  const { data, insulinData, loading, error, fileName, insulinFileName, uploadFile, clearData } = useDexcomData();
  const { theme, toggleTheme } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadStep, setUploadStep] = useState<1 | 2>(1);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const type = await uploadFile(e.target.files[0]);
      if (type === 'glucose') {
        setUploadStep(2);
      } else if (type === 'insulin') {
        // If we are in step 2, we are done.
        // If we are in step 1 and uploaded insulin, maybe we should warn? 
        // But for now, let's just proceed.
      }
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleSkipInsulin = () => {
    // Just proceed to dashboard view (which is triggered by data.length > 0)
    // But we need a way to say "we are done uploading".
    // Actually, the current logic shows Dashboard if data.length > 0.
    // We need to change that condition to check if we are "done".
    // Let's add a 'isUploadComplete' state?
    // Or just rely on step 2 completion.
    // If data.length > 0 AND (uploadStep === 2 OR insulinData.length > 0) -> Dashboard?
    // No, simpler: 
    // If data.length === 0 -> Step 1.
    // If data.length > 0 && uploadStep === 2 -> Step 2.
    // If data.length > 0 && uploadStep === 3 (done) -> Dashboard.
    setUploadStep(3 as any); // Using 3 as "done" state
  };

  // Effect to reset step when data is cleared
  React.useEffect(() => {
    if (data.length === 0) {
      setUploadStep(1);
    }
  }, [data.length]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 font-sans text-gray-900 dark:text-gray-100 transition-colors duration-300">
      {/* Header */}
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

            {data.length > 0 && (
              <button
                onClick={clearData}
                className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                Clear Data
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="w-full md:w-10/12 md:mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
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
        ) : (
          <>
            {/* Step 1: Upload Glucose */}
            {uploadStep === 1 && data.length === 0 && (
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
                        onChange={handleFileChange}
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
            )}

            {/* Step 2: Upload Insulin */}
            {uploadStep === 2 && (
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
                        onChange={async (e) => {
                          await handleFileChange(e);
                          setUploadStep(3 as any);
                        }}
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
                        onClick={handleSkipInsulin}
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
            )}

            {/* Dashboard */}
            {(uploadStep as any) === 3 && data.length > 0 && (
              <div className="space-y-6">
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
                      onClick={clearData}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                      title="Clear Data"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                <Dashboard data={data} insulinData={insulinData} isDarkMode={theme === 'dark'} />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;

import React, { useState } from 'react';
import { useDexcomData } from './hooks/useDexcomData';
import { useTheme } from './hooks/useTheme';
import { Dashboard } from './components/Dashboard';
import { Header } from './components/layout/Header';
import { LoadingState } from './components/upload/LoadingState';
import { UploadGlucoseStep } from './components/upload/UploadGlucoseStep';
import { UploadInsulinStep } from './components/upload/UploadInsulinStep';
import { DataStatusBanner } from './components/dashboard/DataStatusBanner';

function App() {
  const { data, insulinData, loading, error, fileName, insulinFileName, uploadFile, clearData } = useDexcomData();
  const { theme, toggleTheme } = useTheme();

  const [uploadStep, setUploadStep] = useState<1 | 2 | 3>(1);

  // Effect to reset step when data is cleared
  React.useEffect(() => {
    if (data.length === 0) {
      setUploadStep(1);
    }
  }, [data.length]);

  const handleGlucoseUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const type = await uploadFile(e.target.files[0]);
      if (type === 'glucose') {
        setUploadStep(2);
      }
      e.target.value = ''; // Reset input
    }
  };

  const handleInsulinUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await uploadFile(e.target.files[0]);
      setUploadStep(3);
      e.target.value = ''; // Reset input
    }
  };

  const handleSkipInsulin = () => {
    setUploadStep(3);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 font-sans text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        hasData={data.length > 0}
        onClearData={clearData}
      />

      <main className="w-full md:w-10/12 md:mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <LoadingState fileName={fileName} insulinFileName={insulinFileName} />
        ) : (
          <>
            {/* Step 1: Upload Glucose */}
            {uploadStep === 1 && data.length === 0 && (
              <UploadGlucoseStep onUpload={handleGlucoseUpload} error={error} />
            )}

            {/* Step 2: Upload Insulin */}
            {uploadStep === 2 && (
              <UploadInsulinStep
                onUpload={handleInsulinUpload}
                onSkip={handleSkipInsulin}
                error={error}
              />
            )}

            {/* Dashboard */}
            {uploadStep === 3 && data.length > 0 && (
              <div className="space-y-6">
                <DataStatusBanner
                  fileName={fileName}
                  insulinFileName={insulinFileName}
                  onClearData={clearData}
                />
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

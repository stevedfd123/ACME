import React, { useState } from 'react';
import Header from './components/Header';
import InputArea from './components/InputArea';
import ResultsView from './components/ResultsView';
import { parseContentWithGemini } from './services/geminiService';
import { ExtractedData, ParsingStatus } from './types';
import { AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<ParsingStatus>(ParsingStatus.IDLE);
  const [data, setData] = useState<ExtractedData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAnalyze = async (input: { type: 'text' | 'pdf', content: string, manualId?: string }) => {
    setStatus(ParsingStatus.PROCESSING);
    setErrorMsg(null);
    try {
      const result = await parseContentWithGemini(input);
      setData(result);
      setStatus(ParsingStatus.SUCCESS);
    } catch (error) {
      console.error(error);
      setErrorMsg("Failed to process the content. Please check your text and try again.");
      setStatus(ParsingStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-900 relative font-inter">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        
        {status === ParsingStatus.ERROR && (
          <div className="mb-6 bg-red-50/90 border border-red-200 rounded-lg p-4 flex items-center text-red-700 shadow-lg backdrop-blur">
            <AlertCircle className="w-5 h-5 mr-3" />
            <p className="text-sm font-medium">{errorMsg}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-18rem)]">
          
          {/* Left Col: Input */}
          <div className="lg:col-span-5 h-full">
            <div className="h-full bg-white/95 backdrop-blur rounded-xl shadow-[0_0_20px_rgba(0,217,255,0.2)] border border-[#00d9ff]/30 overflow-hidden">
              <InputArea 
                onAnalyze={handleAnalyze} 
                isProcessing={status === ParsingStatus.PROCESSING} 
              />
            </div>
          </div>

          {/* Right Col: Results */}
          <div className="lg:col-span-7 h-full">
            {data ? (
              <ResultsView data={data} />
            ) : (
              <div className="h-full flex flex-col items-center justify-center bg-white/95 backdrop-blur rounded-xl border border-[#00d9ff]/30 shadow-[0_0_20px_rgba(0,217,255,0.1)] text-slate-400 p-8 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 shadow-inner">
                  <AlertCircle className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-medium text-slate-900 mb-1 font-orbitron tracking-wide">No Data Extracted Yet</h3>
                <p className="text-sm max-w-xs text-slate-500">Paste content or upload a PDF on the left and click "Extract Data" to generate the ACME XML report.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
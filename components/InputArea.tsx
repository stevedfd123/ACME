import React, { useState, useRef } from 'react';
import { Sparkles, ClipboardPaste, Trash2, Upload, FileText, Type } from 'lucide-react';

interface InputAreaProps {
  onAnalyze: (input: { type: 'text' | 'pdf'; content: string; manualId?: string }) => void;
  isProcessing: boolean;
}

const InputArea: React.FC<InputAreaProps> = ({ onAnalyze, isProcessing }) => {
  const [mode, setMode] = useState<'text' | 'pdf'>('text');
  const [text, setText] = useState('');
  const [pdfNumber, setPdfNumber] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      setText(clipboardText);
    } catch (err) {
      console.error('Failed to read clipboard', err);
    }
  };

  const handleClear = () => {
    setText('');
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type === 'application/pdf') {
        setSelectedFile(file);
      } else {
        alert('Please upload a valid PDF file.');
      }
    }
  };

  const processSubmission = () => {
    if (mode === 'text') {
      onAnalyze({ type: 'text', content: text, manualId: pdfNumber });
    } else if (mode === 'pdf' && selectedFile) {
      const reader = new FileReader();
      reader.onload = () => {
        // extract base64 string (remove data:application/pdf;base64, prefix)
        const base64String = (reader.result as string).split(',')[1];
        onAnalyze({ type: 'pdf', content: base64String, manualId: pdfNumber });
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const isReady = mode === 'text' ? text.trim().length > 0 : !!selectedFile;

  const handlePdfNumberKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isProcessing && isReady) {
      processSubmission();
    }
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Top Bar: Mode Selection */}
      <div className="p-2 border-b border-slate-100 bg-slate-50 grid grid-cols-2 gap-1">
        <button
          onClick={() => setMode('text')}
          className={`flex items-center justify-center py-2 text-sm font-medium rounded-md transition-all ${
            mode === 'text' 
              ? 'bg-white text-blue-600 shadow-sm border border-slate-200' 
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Type className="w-4 h-4 mr-2" />
          Paste Text
        </button>
        <button
          onClick={() => setMode('pdf')}
          className={`flex items-center justify-center py-2 text-sm font-medium rounded-md transition-all ${
            mode === 'pdf' 
              ? 'bg-white text-blue-600 shadow-sm border border-slate-200' 
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4 mr-2" />
          Upload PDF
        </button>
      </div>

      {/* PDF Number Input Slot */}
      <div className="px-4 py-3 border-b border-slate-100 bg-white">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
          PDF No / Identifier (Optional)
        </label>
        <input 
          type="text" 
          value={pdfNumber}
          onChange={(e) => setPdfNumber(e.target.value)}
          onKeyDown={handlePdfNumberKeyDown}
          placeholder="e.g. 1011.1669v3"
          className="w-full text-sm p-2 border border-slate-200 rounded focus:outline-none focus:border-blue-400 text-slate-700 placeholder-slate-400"
        />
      </div>
      
      {/* Main Input Area */}
      <div className="flex-grow p-4 relative flex flex-col">
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-semibold text-slate-700 text-sm">
            {mode === 'text' ? 'Raw Content' : 'Source File'}
          </h2>
          <div className="flex space-x-2">
            {mode === 'text' && (
              <button
                onClick={handlePaste}
                className="text-xs flex items-center text-slate-600 hover:text-blue-600 transition-colors px-2 py-1 hover:bg-blue-50 rounded"
              >
                <ClipboardPaste className="w-3 h-3 mr-1" />
                Paste
              </button>
            )}
            <button
              onClick={handleClear}
              className="text-xs flex items-center text-slate-600 hover:text-red-600 transition-colors px-2 py-1 hover:bg-red-50 rounded"
            >
              <Trash2 className="w-3 h-3 mr-1" />
              Clear
            </button>
          </div>
        </div>

        {mode === 'text' ? (
          <textarea
            className="w-full flex-grow resize-none border border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 text-sm text-slate-600 font-mono leading-relaxed outline-none"
            placeholder="Paste the raw text of the paper here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        ) : (
          <div 
            className={`flex-grow border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-colors ${
              selectedFile ? 'border-blue-300 bg-blue-50' : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="application/pdf" 
              className="hidden" 
            />
            {selectedFile ? (
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-slate-900">{selectedFile.name}</p>
                <p className="text-xs text-slate-500 mt-1">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                <p className="text-xs text-blue-600 mt-2 font-medium">Click to change file</p>
              </div>
            ) : (
              <div className="text-center cursor-pointer">
                <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-slate-600">Click to Upload PDF</p>
                <p className="text-xs text-slate-400 mt-1">Supported format: .pdf</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Button */}
      <div className="p-4 border-t border-slate-100 bg-slate-50">
        <button
          onClick={processSubmission}
          disabled={isProcessing || !isReady}
          className={`w-full flex items-center justify-center py-3 px-4 rounded-lg text-sm font-medium text-white transition-all
            ${isProcessing || !isReady
              ? 'bg-slate-300 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg active:scale-[0.99]'
            }`}
        >
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
              Processing {mode === 'pdf' ? 'PDF' : 'Content'}...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Extract Data
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default InputArea;
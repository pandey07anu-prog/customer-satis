import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Database, HardDrive, Sparkles, ArrowRight } from 'lucide-react';
import { uploadReviewsFile, triggerAnalysis } from '../services/api';
import ReviewTable from '../components/ReviewTable';

export default function IngestUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setError(null);
    }
  };

  const handleUploadSubmit = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadReviewsFile(file);
      setUploadResult(res);
      if (onUploadSuccess) onUploadSuccess();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload and process file.');
    } finally {
      setUploading(false);
    }
  };

  const handleLoadSampleDataset = async () => {
    setUploading(true);
    setError(null);
    try {
      // Create sample CSV in-memory
      const sampleCsv = `customer_name,product_category,review_text,rating
David Kim,Electronics,The high refresh rate screen is buttery smooth! Charger included in box.,5
Jessica Patel,Audio Gear,Earbud touch controls are glitchy and trigger accidental pauses during workouts.,2
Marcus Brody,Smart Home,Smart thermostat syncs nicely with phone app. Automated temperature scheduling works well.,4
Rachel Vance,Accessories,Keyboard wrist rest cushion collapsed after 3 days of heavy typing. Disappointed.,1
Carlos Gomez,Electronics,Super fast laptop booting speed and excellent heat management under load.,5`;

      const blob = new Blob([sampleCsv], { type: 'text/csv' });
      const sampleFile = new File([blob], 'sample_university_dataset.csv', { type: 'text/csv' });

      const res = await uploadReviewsFile(sampleFile);
      setUploadResult(res);
      if (onUploadSuccess) onUploadSuccess();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load sample dataset.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center justify-center gap-3">
          Upload Customer Reviews
          <span className="px-3 py-1 text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
            Amazon S3 & DynamoDB Ingestion
          </span>
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Upload CSV, Excel (.xlsx), or Text (.txt) files. Files are automatically archived in Amazon S3, parsed, and ingested into Amazon DynamoDB.
        </p>
      </div>

      {/* Upload Drag & Drop Area */}
      <div className="glass-card p-8 rounded-3xl border border-slate-800 space-y-6">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
            file ? 'border-blue-500/60 bg-blue-500/5' : 'border-slate-800 hover:border-slate-700 bg-slate-900/40'
          }`}
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4">
            <UploadCloud className="w-8 h-8" />
          </div>
          <p className="text-sm font-semibold text-white">
            {file ? file.name : 'Drag and drop your review file here'}
          </p>
          <p className="text-xs text-slate-400 mt-1">Supports .CSV, .XLSX, or .TXT formats</p>

          <div className="mt-4 flex items-center justify-center space-x-3">
            <label className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer border border-slate-700 transition-all">
              <span>Browse Files</span>
              <input type="file" accept=".csv,.xlsx,.xls,.txt" onChange={handleFileChange} className="hidden" />
            </label>
            <span className="text-xs text-slate-500">or</span>
            <button
              onClick={handleLoadSampleDataset}
              disabled={uploading}
              className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold border border-amber-500/30 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Load 1-Click Sample Dataset</span>
            </button>
          </div>
        </div>

        {/* Action Button */}
        {file && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <div className="flex items-center space-x-2 text-xs text-slate-400 font-mono">
              <FileText className="w-4 h-4 text-blue-400" />
              <span>{(file.size / 1024).toFixed(1)} KB</span>
            </div>
            <button
              onClick={handleUploadSubmit}
              disabled={uploading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 disabled:opacity-50 flex items-center space-x-2 transition-all"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  <span>Uploading to Amazon S3...</span>
                </>
              ) : (
                <>
                  <span>Upload & Run Comprehend NLP</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Upload Confirmation & Results */}
      {uploadResult && (
        <div className="space-y-6 glass-card p-6 rounded-3xl border border-slate-800 animate-fadeIn">
          <div className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">{uploadResult.message}</h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  Extracted <strong>{uploadResult.reviews_extracted}</strong> reviews & saved to DynamoDB
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 text-xs font-mono text-slate-400 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800">
              <HardDrive className="w-3.5 h-3.5 text-blue-400" />
              <span className="truncate max-w-xs">{uploadResult.s3_path}</span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-400" />
              Newly Extracted & Analyzed Reviews
            </h4>
            <ReviewTable reviews={uploadResult.reviews} />
          </div>
        </div>
      )}
    </div>
  );
}

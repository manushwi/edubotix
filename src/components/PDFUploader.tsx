import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { parsePDF, validatePDFFile, type PDFParseResult } from '@/lib/pdf-parser';
import { cn } from '@/lib/utils';

interface PDFUploaderProps {
  onUploadSuccess: (result: PDFParseResult) => void;
}

type UploadState = 'idle' | 'dragover' | 'parsing' | 'success' | 'error';

export function PDFUploader({ onUploadSuccess }: PDFUploaderProps) {
  const [state, setState] = useState<UploadState>('idle');
  const [error, setError] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [progressStatus, setProgressStatus] = useState<string>('');

  const handleFile = useCallback(async (file: File) => {
    const validation = validatePDFFile(file);
    if (!validation.valid) {
      setState('error');
      setError(validation.error || 'Invalid file');
      return;
    }

    setState('parsing');
    setFileName(file.name);
    setError('');
    setProgressStatus('Extracting text from PDF...');

    try {
      const result = await parsePDF(file, (status) => {
        setProgressStatus(status);
      });
      setState('success');
      setTimeout(() => {
        onUploadSuccess(result);
      }, 800);
    } catch (err) {
      setState('error');
      setError(err instanceof Error ? err.message : 'Failed to parse PDF');
    }
  }, [onUploadSuccess]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setState('idle');
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setState('dragover');
  }, []);

  const handleDragLeave = useCallback(() => {
    setState('idle');
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-xl mx-auto"
    >
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          "relative rounded-2xl border-2 border-dashed p-12 transition-all duration-300 cursor-pointer group",
          state === 'idle' && "border-border hover:border-primary/50 bg-card/50 hover:bg-card",
          state === 'dragover' && "border-primary bg-primary/10 scale-[1.02]",
          state === 'parsing' && "border-primary/50 bg-card",
          state === 'success' && "border-green-500/50 bg-green-500/10",
          state === 'error' && "border-destructive/50 bg-destructive/10"
        )}
      >
        <input
          type="file"
          accept=".pdf"
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={state === 'parsing'}
        />

        <AnimatePresence mode="wait">
          {state === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-button group-hover:scale-110 transition-transform">
                <Upload className="w-8 h-8 text-primary-foreground" />
              </div>
              <div>
                <p className="text-lg font-medium text-foreground">
                  Drop your PDF here
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  or click to browse (max 20MB)
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <FileText className="w-4 h-4" />
                <span>Supports scanned & digital PDFs in English/Hindi</span>
              </div>
            </motion.div>
          )}

          {state === 'dragover' && (
            <motion.div
              key="dragover"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center animate-pulse-glow">
                <Upload className="w-8 h-8 text-primary-foreground" />
              </div>
              <p className="text-lg font-medium text-primary">
                Drop to upload
              </p>
            </motion.div>
          )}

          {state === 'parsing' && (
            <motion.div
              key="parsing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary-foreground animate-spin" />
              </div>
              <div>
                <p className="text-lg font-medium text-foreground">
                  Processing PDF...
                </p>
                <p className="text-sm text-primary mt-1">
                  {progressStatus}
                </p>
                <p className="text-xs text-muted-foreground mt-1 font-mono">
                  {fileName}
                </p>
              </div>
            </motion.div>
          )}

          {state === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-green-500 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-lg font-medium text-green-400">
                  Upload Successful!
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Starting chat...
                </p>
              </div>
            </motion.div>
          )}

          {state === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-destructive flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-destructive-foreground" />
              </div>
              <div>
                <p className="text-lg font-medium text-destructive">
                  Upload Failed
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {error}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setState('idle')}
                className="mt-2"
              >
                Try Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

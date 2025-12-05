import { motion } from 'framer-motion';
import { FileText, CheckCircle, FileStack, ScanText } from 'lucide-react';
import type { PDFDocument } from '@/types/chat';

interface PDFInfoBadgeProps {
  document: PDFDocument;
}

export function PDFInfoBadge({ document }: PDFInfoBadgeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-surface rounded-xl px-4 py-3 flex items-center justify-between gap-4 shadow-card"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <FileText className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground truncate max-w-[200px] sm:max-w-[300px]">
            {document.fileName}
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <FileStack className="w-3 h-3" />
            <span>{document.pageCount} pages</span>
            {document.isScanned && (
              <>
                <span className="text-muted-foreground/50">•</span>
                <ScanText className="w-3 h-3" />
                <span>OCR</span>
              </>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-2 text-xs font-medium text-green-400 bg-green-500/10 px-3 py-1.5 rounded-full">
        <CheckCircle className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{document.isScanned ? 'OCR Complete' : 'Ready'}</span>
        <span className="sm:hidden">Ready</span>
      </div>
    </motion.div>
  );
}

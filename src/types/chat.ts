export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface PDFDocument {
  fileName: string;
  pageCount: number;
  text: string;
  isScanned?: boolean;
}

export interface ChatState {
  messages: Message[];
  pdfDocument: PDFDocument | null;
  isLoading: boolean;
}

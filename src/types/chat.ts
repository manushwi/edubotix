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
}

export interface ChatState {
  messages: Message[];
  pdfDocument: PDFDocument | null;
  isLoading: boolean;
}

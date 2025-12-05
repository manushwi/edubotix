import * as pdfjsLib from 'pdfjs-dist';

// Set the worker source
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export interface PDFParseResult {
  text: string;
  pageCount: number;
  fileName: string;
}

export async function parsePDF(file: File): Promise<PDFParseResult> {
  return new Promise(async (resolve, reject) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      let fullText = '';
      const pageCount = pdf.numPages;

      for (let i = 1; i <= pageCount; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        fullText += `\n--- Page ${i} ---\n${pageText}`;
      }

      resolve({
        text: fullText.trim(),
        pageCount,
        fileName: file.name,
      });
    } catch (error) {
      reject(new Error('Failed to parse PDF. Please ensure the file is a valid PDF.'));
    }
  });
}

export function validatePDFFile(file: File): { valid: boolean; error?: string } {
  const maxSize = 20 * 1024 * 1024; // 20MB
  
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    return { valid: false, error: 'Please upload a PDF file.' };
  }
  
  if (file.size > maxSize) {
    return { valid: false, error: 'File size exceeds 20MB limit.' };
  }
  
  return { valid: true };
}

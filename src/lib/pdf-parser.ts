import Tesseract from 'tesseract.js';

export interface PDFParseResult {
  text: string;
  pageCount: number;
  fileName: string;
  isScanned?: boolean;
}

// Load pdf.js from CDN to avoid top-level await issues
let pdfjsLib: any = null;

async function loadPdfJs(): Promise<any> {
  if (pdfjsLib) return pdfjsLib;
  
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if ((window as any).pdfjsLib) {
      pdfjsLib = (window as any).pdfjsLib;
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      resolve(pdfjsLib);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.async = true;
    
    script.onload = () => {
      pdfjsLib = (window as any).pdfjsLib;
      if (pdfjsLib) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(pdfjsLib);
      } else {
        reject(new Error('Failed to load PDF.js library'));
      }
    };
    
    script.onerror = () => {
      reject(new Error('Failed to load PDF.js script'));
    };
    
    document.head.appendChild(script);
  });
}

async function renderPageToImage(page: any, scale: number = 2): Promise<string> {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  
  await page.render({
    canvasContext: context,
    viewport: viewport,
  }).promise;
  
  return canvas.toDataURL('image/png');
}

async function performOCR(imageData: string, pageNum: number): Promise<string> {
  try {
    // Use Hindi + English for OCR to support both languages
    const result = await Tesseract.recognize(
      imageData,
      'hin+eng', // Hindi and English language support
      {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            console.log(`OCR Page ${pageNum}: ${Math.round(m.progress * 100)}%`);
          }
        },
      }
    );
    return result.data.text;
  } catch (error) {
    console.error(`OCR failed for page ${pageNum}:`, error);
    return '';
  }
}

export async function parsePDF(file: File, onProgress?: (status: string) => void): Promise<PDFParseResult> {
  try {
    const pdfjs = await loadPdfJs();
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    
    let fullText = '';
    const pageCount = pdf.numPages;
    let isScanned = false;
    let totalExtractedChars = 0;

    // First pass: try to extract text normally
    onProgress?.('Extracting text from PDF...');
    for (let i = 1; i <= pageCount; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ')
        .trim();
      
      totalExtractedChars += pageText.length;
      fullText += `\n--- Page ${i} ---\n${pageText}`;
    }

    // Check if PDF appears to be scanned (very little text extracted)
    const avgCharsPerPage = totalExtractedChars / pageCount;
    const isLikelyScanned = avgCharsPerPage < 100; // Less than 100 chars per page suggests scanned PDF

    if (isLikelyScanned) {
      isScanned = true;
      onProgress?.('Scanned PDF detected. Running OCR (this may take a moment)...');
      fullText = '';
      
      // Second pass: perform OCR on each page
      for (let i = 1; i <= pageCount; i++) {
        onProgress?.(`Running OCR on page ${i} of ${pageCount}...`);
        const page = await pdf.getPage(i);
        const imageData = await renderPageToImage(page);
        const ocrText = await performOCR(imageData, i);
        fullText += `\n--- Page ${i} ---\n${ocrText}`;
      }
    }

    return {
      text: fullText.trim(),
      pageCount,
      fileName: file.name,
      isScanned,
    };
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF. Please ensure the file is a valid PDF.');
  }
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

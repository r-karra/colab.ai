import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const data = new Uint8Array(arrayBuffer);

    // Dynamic import of the legacy build for Node.js compatibility
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');

    // Load the document
    const loadingTask = pdfjs.getDocument({
      data,
      disableFontFace: true,
      useSystemFonts: true,
    });
    
    const pdf = await loadingTask.promise;
    let fullText = "";
    
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => (item as any).str || "")
          .join(" ");
        fullText += pageText + "\n";
    }
    
    return NextResponse.json({ text: fullText });
  } catch (error: any) {
    console.error('PDF extraction error:', error);
    return NextResponse.json({ error: 'Failed to extract text from PDF: ' + error.message }, { status: 500 });
  }
}

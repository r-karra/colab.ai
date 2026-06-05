import { NextRequest, NextResponse } from 'next/server';
import zlib from 'zlib';

export const dynamic = 'force-dynamic';

function extractStreams(buffer: Buffer): Buffer[] {
  const streams: Buffer[] = [];
  let index = 0;
  
  while (true) {
    const streamStart = buffer.indexOf('stream', index);
    if (streamStart === -1) break;
    
    let contentStart = streamStart + 6;
    // Skip optional line ending after 'stream' name
    if (buffer[contentStart] === 13) contentStart++; // \r
    if (buffer[contentStart] === 10) contentStart++; // \n
    
    const streamEnd = buffer.indexOf('endstream', contentStart);
    if (streamEnd === -1) break;
    
    const streamData = buffer.subarray(contentStart, streamEnd);
    streams.push(streamData);
    
    index = streamEnd + 9;
  }
  return streams;
}

function extractTextFromStream(textString: string): string {
  let text = '';
  
  // 1. Process TJ: e.g. [(text) 10 (more text)] TJ
  const tjRegex = /\[([\s\S]*?)\]\s*TJ/g;
  let match;
  while ((match = tjRegex.exec(textString)) !== null) {
    const content = match[1];
    const parenRegex = /\(([^)]*)\)/g;
    let pm;
    while ((pm = parenRegex.exec(content)) !== null) {
      text += pm[1];
    }
    text += ' ';
  }
  
  // 2. Process Tj: e.g. (text) Tj
  const tjSingleRegex = /\(([^)]*)\)\s*Tj/g;
  while ((match = tjSingleRegex.exec(textString)) !== null) {
    text += match[1] + ' ';
  }
  
  return text;
}

function extractTextFromPdfBuffer(buffer: Buffer): string {
  const streams = extractStreams(buffer);
  let fullText = '';
  
  for (const stream of streams) {
    let decompressed: Buffer | null = null;
    
    try {
      decompressed = zlib.inflateSync(stream);
    } catch (e1) {
      try {
        decompressed = zlib.inflateRawSync(stream);
      } catch (e2) {
        try {
          decompressed = zlib.unzipSync(stream);
        } catch (e3) {
          // Keep as raw stream if not compressed or unsupported compression
          decompressed = stream;
        }
      }
    }
    
    if (decompressed) {
      // Decode string and extract text elements
      const textString = decompressed.toString('binary');
      const text = extractTextFromStream(textString);
      if (text.trim()) {
        const cleaned = text
          .replace(/\\([\(\)])/g, '$1')
          .replace(/\\r/g, '\r')
          .replace(/\\n/g, '\n')
          .replace(/\\t/g, '\t');
        fullText += cleaned + '\n';
      }
    }
  }
  
  // Normalize double whitespaces and line endings
  return fullText.replace(/\s+/g, ' ').trim();
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const extractedText = extractTextFromPdfBuffer(buffer);
    
    return NextResponse.json({ text: extractedText });
  } catch (error: any) {
    console.error('PDF extraction error:', error);
    return NextResponse.json({ error: 'Failed to extract text from PDF: ' + error.message }, { status: 500 });
  }
}

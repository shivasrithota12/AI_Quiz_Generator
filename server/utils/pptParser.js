const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

/**
 * Extract text content from a PowerPoint file.
 * For .pptx files, we unzip the archive and parse the slide XML files.
 * For .ppt (legacy) files, we attempt to read as raw text.
 */
async function extractTextFromPPT(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  
  if (ext === '.pptx') {
    return await extractFromPPTX(filePath);
  } else if (ext === '.ppt') {
    return await extractFromPPT(filePath);
  } else {
    throw new Error('Unsupported file format. Please upload a .ppt or .pptx file.');
  }
}

/**
 * Extract text from .pptx files by parsing the internal XML
 * .pptx is a ZIP archive containing slide XML files
 */
async function extractFromPPTX(filePath) {
  try {
    const buffer = fs.readFileSync(filePath);
    const zip = await JSZip.loadAsync(buffer);
    
    // Collect all slide XML files (sorted by slide number)
    const slideFiles = [];
    zip.forEach((relativePath, zipEntry) => {
      if (/^ppt\/slides\/slide\d+\.xml$/.test(relativePath)) {
        slideFiles.push(relativePath);
      }
    });
    
    // Sort slides numerically
    slideFiles.sort((a, b) => {
      const numA = parseInt(a.match(/slide(\d+)\.xml$/)[1]);
      const numB = parseInt(b.match(/slide(\d+)\.xml$/)[1]);
      return numA - numB;
    });
    
    if (slideFiles.length === 0) {
      throw new Error('No slides found in the presentation.');
    }
    
    const slides = [];
    let fullText = '';
    
    for (const slideFile of slideFiles) {
      const slideXml = await zip.file(slideFile).async('string');
      const slideText = extractTextFromSlideXml(slideXml);
      slides.push(slideText);
      fullText += slideText + '\n\n';
    }
    
    fullText = fullText.trim();
    
    return {
      fullText: fullText,
      slides: slides,
      slideCount: slides.length
    };
  } catch (error) {
    if (error.message.includes('No slides found')) {
      throw error;
    }
    throw new Error(`Failed to parse PPTX file: ${error.message}`);
  }
}

/**
 * Extract text content from a slide XML string
 * PowerPoint stores text in <a:t> elements within slide XML
 */
function extractTextFromSlideXml(xml) {
  // Extract text from <a:t> tags (the standard text elements in PPTX)
  const textMatches = xml.match(/<a:t[^>]*>([^<]*)<\/a:t>/g) || [];
  
  let text = textMatches
    .map(match => {
      const content = match.replace(/<[^>]*>/g, '');
      return content;
    })
    .join(' ')
    .trim();
  
  // Also try to extract from <p:txBody> blocks to preserve paragraph structure
  const paraMatches = xml.match(/<a:p>.*?<\/a:p>/gs) || [];
  if (paraMatches.length > 1) {
    // If we have multiple paragraphs, join them with newlines
    const paragraphs = paraMatches.map(para => {
      const tMatches = para.match(/<a:t[^>]*>([^<]*)<\/a:t>/g) || [];
      return tMatches
        .map(m => m.replace(/<[^>]*>/g, ''))
        .join(' ')
        .trim();
    }).filter(p => p.length > 0);
    
    text = paragraphs.join('\n');
  }
  
  return text || '';
}

/**
 * Extract text from legacy .ppt files
 * These are binary format and harder to parse; we attempt basic extraction
 */
async function extractFromPPT(filePath) {
  try {
    // For .ppt files, try to extract any readable text
    const buffer = fs.readFileSync(filePath);
    const text = buffer.toString('utf-8');
    
    // Filter out non-printable characters and try to find English text
    const cleanedText = text
      .replace(/[^\x20-\x7E\n\r]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    if (cleanedText.length < 50) {
      throw new Error('Could not extract content from .ppt file. Consider saving as .pptx format.');
    }
    
    const slides = splitIntoSlides(cleanedText);
    
    return {
      fullText: cleanedText,
      slides: slides,
      slideCount: slides.length || 1
    };
  } catch (error) {
    if (error.message.includes('Could not extract')) {
      throw error;
    }
    throw new Error(`Failed to parse PPT file: ${error.message}`);
  }
}

/**
 * Split extracted text into logical slides based on slide markers or paragraph breaks
 */
function splitIntoSlides(text) {
  // Try to split by common slide separators
  const slideSeparators = [
    /slide\s*\d+/gi,
    /={3,}/g,
    /-{3,}/g,
    /\n\s*\n\s*\n+/g
  ];
  
  for (const separator of slideSeparators) {
    const parts = text.split(separator).filter(s => s.trim().length > 0);
    if (parts.length > 1) {
      return parts.map(p => p.trim());
    }
  }
  
  // If no slide separators found, return the whole text as one slide
  return text.trim().length > 0 ? [text.trim()] : [];
}

/**
 * Get the total number of slides
 */
function getSlideCount(slides) {
  return slides.length;
}

module.exports = {
  extractTextFromPPT,
  getSlideCount
};
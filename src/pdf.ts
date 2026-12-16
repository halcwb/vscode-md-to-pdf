/**
 * Markdown → PDF conversion core.
 * Free of any `vscode` dependency so it can be shared by the extension and the CLI.
 */

import * as path from 'path';
import * as fs from 'fs';
import * as crypto from 'crypto';
import { pathToFileURL } from 'url';

import { PDF_STYLES } from './styles';
import { getBrowser } from './browser';
import { renderMarkdownToHtml } from './markdown';

// ============================================
// Types
// ============================================

export interface PdfMargins {
  top: string;
  right: string;
  bottom: string;
  left: string;
}

export const PAGE_FORMATS = ['A4', 'Letter', 'Legal', 'A3', 'A5'] as const;
export type PageFormat = (typeof PAGE_FORMATS)[number];

export const DEFAULT_MARGINS: PdfMargins = {
  top: '15mm',
  right: '15mm',
  bottom: '15mm',
  left: '15mm',
};

export interface ConversionResult {
  /** src of every <img> that failed to load */
  brokenImages: string[];
}

// ============================================
// Conversion
// ============================================

/**
 * Convert HTML content to PDF file.
 *
 * The HTML is written to a temporary file inside basePath and loaded via
 * page.goto('file://…') rather than page.setContent(). This is required so that
 * the document's origin is file:// — otherwise Chromium blocks <img src="file://…">
 * loads from the about:blank origin that setContent produces, and images end up
 * rendered as broken links in the PDF.
 */
export async function convertHtmlToPdf(
  htmlContent: string,
  outputPath: string,
  format: PageFormat,
  margins: PdfMargins,
  basePath: string
): Promise<ConversionResult> {
  const tmpHtmlPath = path.join(
    basePath,
    `.md-to-pdf-${crypto.randomBytes(6).toString('hex')}.html`
  );
  fs.writeFileSync(tmpHtmlPath, htmlContent, 'utf-8');

  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    await page.goto(pathToFileURL(tmpHtmlPath).toString(), {
      waitUntil: 'networkidle0',
      timeout: 30000,
    });

    const brokenImages = await page.$$eval('img', (imgs) =>
      imgs
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute('src') ?? '')
    );

    await page.pdf({
      path: outputPath,
      format,
      margin: margins,
      printBackground: true,
      displayHeaderFooter: false,
      preferCSSPageSize: true,
    });

    return { brokenImages };
  } finally {
    await page.close();
    try {
      fs.unlinkSync(tmpHtmlPath);
    } catch {
      // best-effort cleanup
    }
  }
}

/**
 * Read a Markdown file and write it as a PDF.
 * Relative image paths are resolved against the Markdown file's folder.
 */
export async function convertMarkdownFileToPdf(
  markdownPath: string,
  pdfPath: string,
  format: PageFormat = 'A4',
  margins: PdfMargins = DEFAULT_MARGINS
): Promise<ConversionResult> {
  const basePath = path.dirname(markdownPath);
  const title = path.basename(markdownPath).replace(/\.md$/i, '');
  const markdownContent = fs.readFileSync(markdownPath, 'utf-8');
  const htmlContent = renderMarkdownToHtml(markdownContent, title, basePath, PDF_STYLES);
  return convertHtmlToPdf(htmlContent, pdfPath, format, margins, basePath);
}

/**
 * Pick the output path for a PDF. With `newFile`, an existing file is kept
 * and a numbered name (name-1.pdf, name-2.pdf, …) is returned instead.
 */
export function resolvePdfPath(pdfPath: string, newFile: boolean): string {
  if (!newFile || !fs.existsSync(pdfPath)) {
    return pdfPath;
  }
  const dir = path.dirname(pdfPath);
  const name = path.basename(pdfPath, '.pdf');
  let counter = 1;
  let candidate = pdfPath;
  while (fs.existsSync(candidate)) {
    candidate = path.join(dir, `${name}-${counter}.pdf`);
    counter++;
  }
  return candidate;
}

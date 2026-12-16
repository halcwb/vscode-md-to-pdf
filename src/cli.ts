#!/usr/bin/env node
/**
 * md-to-pdf-blazing command line tool.
 * Converts Markdown files to PDF with the same renderer and styles as the extension.
 */

import * as path from 'path';
import * as fs from 'fs';
import { parseArgs } from 'util';

import { closeBrowser } from './browser';
import {
  convertMarkdownFileToPdf,
  resolvePdfPath,
  DEFAULT_MARGINS,
  PAGE_FORMATS,
  PageFormat,
  PdfMargins,
} from './pdf';

const USAGE = `Usage: md-to-pdf-blazing [options] <file.md> [more.md ...]

Convert Markdown files to PDF using a locally installed Chrome, Chromium, Edge or Brave.

Options:
  -o, --out-dir <dir>    Write PDFs to this folder (created if missing).
                         Default: next to each Markdown file.
  -f, --format <format>  Page format: ${PAGE_FORMATS.join(', ')}. Default: A4.
  -m, --margin <css>     Page margins, CSS shorthand with 1, 2, 3 or 4 values,
                         e.g. "15mm", "10mm 20mm", "1in 0.5in 1in 0.5in".
                         Default: 15mm on all sides.
  -n, --new-file         Keep an existing PDF and write name-1.pdf, name-2.pdf, …
                         Default: overwrite.
  -s, --strict           Exit with an error when an image fails to load.
  -h, --help             Show this help.
  -v, --version          Show the version.`;

function fail(message: string): never {
  console.error(`md-to-pdf-blazing: ${message}`);
  console.error(`Run 'md-to-pdf-blazing --help' for usage.`);
  process.exit(2);
}

function parseMargins(value: string): PdfMargins {
  const parts = value.trim().split(/[\s,]+/).filter(Boolean);
  if (parts.length < 1 || parts.length > 4) {
    fail(`invalid --margin "${value}": give 1 to 4 values`);
  }
  const [top, right = top, bottom = top, left = right] = parts;
  return { top, right, bottom, left };
}

function readVersion(): string {
  try {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8')
    );
    return pkg.version ?? 'unknown';
  } catch {
    return 'unknown';
  }
}

async function main(): Promise<number> {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: {
        'out-dir': { type: 'string', short: 'o' },
        format: { type: 'string', short: 'f', default: 'A4' },
        margin: { type: 'string', short: 'm' },
        'new-file': { type: 'boolean', short: 'n', default: false },
        strict: { type: 'boolean', short: 's', default: false },
        help: { type: 'boolean', short: 'h', default: false },
        version: { type: 'boolean', short: 'v', default: false },
      },
    });
  } catch (err) {
    fail((err as Error).message);
  }
  const { values, positionals } = parsed;

  if (values.help) {
    console.log(USAGE);
    return 0;
  }
  if (values.version) {
    console.log(readVersion());
    return 0;
  }
  if (positionals.length === 0) {
    fail('no input files');
  }

  const format = PAGE_FORMATS.find(
    (f) => f.toLowerCase() === String(values.format).toLowerCase()
  ) as PageFormat | undefined;
  if (!format) {
    fail(`invalid --format "${values.format}": use one of ${PAGE_FORMATS.join(', ')}`);
  }
  const margins = values.margin ? parseMargins(values.margin) : DEFAULT_MARGINS;

  const outDir = values['out-dir'] ? path.resolve(values['out-dir']) : undefined;
  if (outDir) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  let failures = 0;
  for (const input of positionals) {
    const mdPath = path.resolve(input);
    if (!fs.existsSync(mdPath) || !fs.statSync(mdPath).isFile()) {
      console.error(`✗ ${input}: file not found`);
      failures++;
      continue;
    }

    const pdfName = path.basename(mdPath).replace(/\.(md|markdown)$/i, '') + '.pdf';
    const pdfPath = resolvePdfPath(
      path.join(outDir ?? path.dirname(mdPath), pdfName),
      values['new-file']
    );

    const start = Date.now();
    try {
      const { brokenImages } = await convertMarkdownFileToPdf(mdPath, pdfPath, format, margins);
      const seconds = ((Date.now() - start) / 1000).toFixed(1);
      console.log(`✓ ${input} → ${pdfPath} (${seconds}s)`);
      if (brokenImages.length > 0) {
        console.error(`  ⚠ ${brokenImages.length} image(s) failed to load:`);
        for (const src of brokenImages) {
          console.error(`    ${src}`);
        }
        if (values.strict) {
          failures++;
        }
      }
    } catch (err) {
      console.error(`✗ ${input}: ${(err as Error).message}`);
      failures++;
    }
  }

  return failures > 0 ? 1 : 0;
}

main()
  .then(async (code) => {
    await closeBrowser();
    process.exit(code);
  })
  .catch(async (err) => {
    console.error(err);
    await closeBrowser();
    process.exit(1);
  });

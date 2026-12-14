/**
 * Markdown parsing with syntax highlighting and task list support
 */

import * as path from 'path';
import type MarkdownIt from 'markdown-it';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import python from 'highlight.js/lib/languages/python';
import java from 'highlight.js/lib/languages/java';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import csharp from 'highlight.js/lib/languages/csharp';
import go from 'highlight.js/lib/languages/go';
import rust from 'highlight.js/lib/languages/rust';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import shell from 'highlight.js/lib/languages/shell';
import yaml from 'highlight.js/lib/languages/yaml';
import sql from 'highlight.js/lib/languages/sql';
import ini from 'highlight.js/lib/languages/ini';
import markdown from 'highlight.js/lib/languages/markdown';

// Register languages
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('python', python);
hljs.registerLanguage('java', java);
hljs.registerLanguage('c', c);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('csharp', csharp);
hljs.registerLanguage('go', go);
hljs.registerLanguage('rust', rust);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('shell', shell);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('ini', ini);
hljs.registerLanguage('markdown', markdown);

let mdInstance: MarkdownIt | null = null;

/**
 * Get or create a configured markdown-it instance
 */
export function getMarkdownParser(): MarkdownIt {
  if (mdInstance) {
    return mdInstance;
  }

  const MarkdownIt = require('markdown-it');

  const md: MarkdownIt = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: true,
    breaks: false,
    highlight: function (str: string, lang: string): string {
      if (lang && hljs.getLanguage(lang)) {
        try {
          return '<pre class="hljs"><code>' +
            hljs.highlight(str, { language: lang, ignoreIllegals: true }).value +
            '</code></pre>';
        } catch (__) { }
      }

      return '<pre class="hljs"><code>' + md.utils.escapeHtml(str) + '</code></pre>';
    }
  });

  // Add task list support
  addTaskListPlugin(md);

  mdInstance = md;
  return md;
}

/**
 * Plugin to render GitHub-style task lists
 */
function addTaskListPlugin(md: MarkdownIt): void {
  const originalRule =
    md.renderer.rules.list_item_open ||
    function (tokens: any[], idx: number, options: any, _env: any, self: any) {
      return self.renderToken(tokens, idx, options);
    };

  md.renderer.rules.list_item_open = function (tokens: any[], idx: number, options: any, env: any, self: any) {
    const token = tokens[idx];
    const nextToken = tokens[idx + 2];

    if (nextToken?.content) {
      const content = nextToken.content;

      if (content.startsWith('[ ] ')) {
        nextToken.content = content.slice(4);
        token.attrPush(['class', 'task-list-item']);
        return '<li class="task-list-item"><input type="checkbox" disabled> ';
      }

      if (content.startsWith('[x] ') || content.startsWith('[X] ')) {
        nextToken.content = content.slice(4);
        token.attrPush(['class', 'task-list-item task-list-item-checked']);
        return '<li class="task-list-item task-list-item-checked"><input type="checkbox" checked disabled> ';
      }
    }

    return originalRule(tokens, idx, options, env, self);
  };
}

/**
 * Convert an <img> src value to an absolute file:// URL.
 * Handles Windows backslashes, '#' in filenames, URL-encoded segments,
 * already-file: URLs, and absolute/relative paths. Remote URLs (http/https)
 * and data: URIs pass through unchanged.
 */
function toFileUrl(src: string, basePath: string): string {
  let href = decodeURIComponent(src)
    .replace(/("|')/g, '')
    .replace(/\\/g, '/')
    .replace(/#/g, '%23');

  let protocol: string | null = null;
  try {
    protocol = new URL(href).protocol;
  } catch {
    // not a valid absolute URL — treat as path
  }

  if (protocol === 'http:' || protocol === 'https:' || protocol === 'data:') {
    return src;
  }

  if (protocol === 'file:') {
    return href.startsWith('file:///') ? href : href.replace(/^file:\/\//, 'file:///');
  }

  if (!protocol || path.isAbsolute(href) || path.win32.isAbsolute(href)) {
    let resolved = path.resolve(basePath, href)
      .replace(/\\/g, '/')
      .replace(/#/g, '%23');
    if (resolved.startsWith('//')) {
      return 'file:' + resolved;       // UNC path
    } else if (resolved.startsWith('/')) {
      return 'file://' + resolved;     // POSIX absolute
    } else {
      return 'file:///' + resolved;    // Windows absolute (e.g. C:/...)
    }
  }

  return src;
}

/**
 * Rewrite <img src="…"> attributes in rendered HTML to absolute file:// URLs.
 * Catches both markdown-rendered <img> tags and raw <img> tags from html_block.
 */
function resolveImagePaths(html: string, basePath: string): string {
  return html.replace(
    /(<img[^>]+src=)(["'])([^"']+)\2/gi,
    (_match, prefix, quote, src) => `${prefix}${quote}${toFileUrl(src, basePath)}${quote}`
  );
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Render markdown content to HTML
 */
export function renderMarkdownToHtml(
  markdownContent: string,
  title: string,
  basePath: string,
  styles: string
): string {
  const mdParser = getMarkdownParser();
  let htmlContent = mdParser.render(markdownContent);

  // Resolve relative image paths
  htmlContent = resolveImagePaths(htmlContent, basePath);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>${styles}</style>
</head>
<body>
  ${htmlContent}
</body>
</html>`;
}


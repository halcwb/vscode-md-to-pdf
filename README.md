# MD to PDF - Blazing Fast ⚡

[![Visual Studio Marketplace Version](https://img.shields.io/visual-studio-marketplace/v/good-code-solutions.md-to-pdf-blazing)](https://marketplace.visualstudio.com/items?itemName=good-code-solutions.md-to-pdf-blazing)
[![Visual Studio Marketplace Installs](https://img.shields.io/visual-studio-marketplace/i/good-code-solutions.md-to-pdf-blazing)](https://marketplace.visualstudio.com/items?itemName=good-code-solutions.md-to-pdf-blazing)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Convert Markdown to PDF instantly with a single click. Beautiful GitHub-style formatting with syntax highlighting.

## ✨ Features

- **⚡ Blazing Fast** — Persistent browser instance for near-instant conversions
- **🎨 Beautiful Output** — GitHub-flavored styling with syntax highlighting
- **📊 Full Support** — Tables, code blocks, task lists, ASCII diagrams
- **🖱️ One-Click** — Convert from title bar, context menu, or status bar
- **⌨️ Keyboard Shortcut** — `Cmd+Alt+P` (Mac) / `Ctrl+Alt+P` (Windows/Linux)
- **⚙️ Configurable** — Page format, margins, and more
- **👀 PDF Viewer** — View generated PDFs directly in VS Code
- **🔄 Smart Overwrite** — Choose to overwrite or create new files with sequence numbers

## 📸 Screenshots

### Preview
![Feature Preview](images/demo-preview.png)

*See [examples/feature-showcase.md](examples/feature-showcase.md) for the source file.*


## 🚀 Usage

### Method 1: Title Bar Button
Click the **PDF** button in the editor title bar when viewing a Markdown file.

### Method 2: Context Menu
Right-click on a `.md` file in the Explorer or editor and select **MD to PDF: Convert to PDF**.

### Method 3: Status Bar
Click the **PDF** button in the status bar when a Markdown file is open.

### Method 4: Keyboard Shortcut
Press `Cmd+Alt+P` (Mac) or `Ctrl+Alt+P` (Windows/Linux) while editing a Markdown file.

## 💻 Command Line

The same converter is available outside VS Code as `md-to-pdf-blazing`. It uses the same renderer, styles and browser lookup as the extension.

```bash
npm install
npm run build        # builds out/extension.js and out/cli.js
npm link             # optional: puts md-to-pdf-blazing on your PATH
```

`out/cli.js` is a single bundled file, so it also runs on its own with `node out/cli.js`.

```bash
md-to-pdf-blazing notes.md                      # writes notes.pdf next to notes.md
md-to-pdf-blazing -o pdf docs/*.md              # writes every PDF into ./pdf
md-to-pdf-blazing -f Letter -m "10mm 20mm" a.md # Letter, 10mm top/bottom, 20mm left/right
```

| Option | Default | Description |
|--------|---------|-------------|
| `-o, --out-dir <dir>` | next to each file | Folder for the PDFs, created if missing |
| `-f, --format <format>` | `A4` | `A4`, `Letter`, `Legal`, `A3` or `A5` |
| `-m, --margin <css>` | `15mm` | CSS margin shorthand with 1 to 4 values |
| `-n, --new-file` | off | Keep an existing PDF and write `name-1.pdf`, … instead |
| `-s, --strict` | off | Fail when an image cannot be loaded |

Relative image paths are resolved against each Markdown file's folder. Images that fail to load are listed as warnings. Exit code is `0` on success, `1` when a file failed (or an image, with `--strict`), and `2` for invalid options.

## ⚙️ Settings

| Setting | Default | Description |
|---------|---------|-------------|
| `md-to-pdf.openAfterConversion` | `true` | Automatically open PDF after conversion |
| `md-to-pdf.pageFormat` | `"A4"` | Page format: A4, Letter, Legal, A3, A5 |
| `md-to-pdf.margins` | `{...}` | Page margins (top, right, bottom, left) |
| `md-to-pdf.onFileExists` | `"overwrite"` | Behavior when file exists: `overwrite` or `newFile` |
| `md-to-pdf.viewer` | `"internal"` | Viewer to use: `system` (default app) or `internal` (VS Code) |

### Example Configuration

```json
{
  "md-to-pdf.openAfterConversion": true,
  "md-to-pdf.pageFormat": "Letter",
  "md-to-pdf.margins": {
    "top": "20mm",
    "right": "20mm",
    "bottom": "20mm",
    "left": "20mm"
  },
  "md-to-pdf.onFileExists": "newFile",
  "md-to-pdf.viewer": "internal"
}
```

## 📋 Requirements

- **VS Code** 1.85.0 or higher
- **Browser**: Chrome, Chromium, Microsoft Edge, or Brave (automatically detected)

## 🛠️ Supported Markdown Features

- ✅ Headings (H1-H6)
- ✅ Bold, italic, strikethrough
- ✅ Links and images
- ✅ Ordered and unordered lists
- ✅ Task lists (checkboxes)
- ✅ Code blocks with syntax highlighting
- ✅ Inline code
- ✅ Tables
- ✅ Blockquotes
- ✅ Horizontal rules
- ✅ ASCII diagrams

## 🐛 Known Issues

- Large files may take longer to convert
- Some custom fonts may not render in the PDF

## 📝 Release Notes

See [CHANGELOG.md](CHANGELOG.md) for release notes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This extension is licensed under the [MIT License](LICENSE).

---

**Enjoy!** If you find this extension useful, please consider leaving a ⭐️ review on the marketplace.

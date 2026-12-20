# KIBI — Exact KB Image, PDF & Document Studio

> **100% Private, Browser-Side Media & Document Toolkit** — Compress images and PDFs to exact KB sizes, prepare official ID photos (PPSC, FPSC, NTS, NADRA), and batch-process files with zero server uploads.

---

## ✨ Key Features

- **Exact KB Compression:** Compress JPEG, PNG, WebP, and PDF files to exact target sizes (20KB, 50KB, 100KB, 200KB).
- **Pakistan Govt & Exam Presets:** One-click photo and document sizing for **PPSC, FPSC, NTS, and NADRA**.
- **Passport & CNIC Studio:** Auto-crop, resize, and background replacement for official IDs.
- **Batch Compress (ZIP):** Process multiple images simultaneously and download as a single ZIP archive.
- **AI Upscaling & Background Tools:** Upscale images to 4K/8K, remove backgrounds, and convert formats (ICO/ICNS, JPG, PNG, WebP).
- **PDF Suite:** Merge, split, edit, and compress PDFs directly in the browser.
- **Bilingual & Theme Support:** Full **English / Urdu (اردو)** interface with Dark & Light modes.

---

## 🏗️ Monorepo Architecture

`	ext
kibi/
├── apps/
│   └── web/            # Next.js App Router frontend & client-side engines
└── packages/
    └── presets/        # Shared size presets & validation schemas
`

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Local Development
`ash
# Install dependencies
npm install

# Run development server
npm run dev
`

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔒 Privacy First
All image, PDF, and file operations run locally inside your browser. No user files are ever uploaded or stored on external servers.

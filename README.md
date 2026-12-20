<div align="center">

<img src="assets/seo/og-preview.png" alt="KIBI Banner" width="100%" />

# KIBI — Exact KB Image, PDF & Document Studio

**100% Client-Side, Zero-Upload Media Compression & Govt Form Photo Engine**

<p>
  <img src="assets/seo/badge-next.svg" alt="Next.js" />
  <img src="assets/seo/badge-ts.svg" alt="TypeScript" />
  <img src="assets/seo/badge-privacy.svg" alt="Privacy" />
  <img src="assets/seo/badge-mit.svg" alt="MIT License" />
</p>

</div>

---

## Live Preview & Interactive Showcase

* **Live Web App:** [Launch KIBI Studio](https://vercel.app) *(Update with your live Vercel URL)*
* **Zero Server Upload:** Runs 100% locally in your browser using WebAssembly & Canvas engines—your documents never leave your device.

---

## Feature Breakdown (Pro Capabilities)

| Module | Key Features Included |
| :--- | :--- |
| **Exact KB Optimizer** | Binary-search quality solver to hit exact file sizes (`20KB`, `50KB`, `100KB`, `200KB`) without visible artifacts. |
| **Pakistan Govt & Exam Presets** | One-click dimension & KB compliance presets for **PPSC, FPSC, NTS, and NADRA** applications. |
| **Passport & CNIC Studio** | Auto-crop, background replacement, and print-ready sheet generator for official IDs. |
| **Batch Compress (ZIP)** | Multi-file parallel processing queue with instant single-click `.zip` archive export. |
| **AI Upscale & Format Suite** | 4K/8K upscaling, background removal, and lossless conversion (`ICO/ICNS`, `JPG`, `PNG`, `WebP`). |
| **Client-Side PDF Engine** | Merge, split, reorder, compress, and convert images to PDF directly in memory. |
| **Bilingual & Spatial UI** | Full **English / Urdu (اردو)** localization with Dark/Light themes and odometer metrics. |

---

## Monorepo Architecture

```text
kibi/
├── apps/
│   └── web/            # Next.js App Router frontend, UI components & WASM/Canvas engines
├── packages/
│   └── presets/        # Shared govt/exam dimension & KB validation schemas
└── assets/
    └── seo/            # Open Graph banner & local SVG badges
```

---

## Local Development

```bash
# Install monorepo dependencies
npm install

# Start Next.js development server
npm run dev
```

Open `http://localhost:3000` in your browser.

# Shelfmark
![Status: alpha](https://img.shields.io/badge/status-alpha-663843)

Photograph your bookshelf and print a next-read bookmark from books you actually own. [Open Shelfmark](https://bhav1212.github.io/shelfmark/).

![An invented shelf and its printable reading slip](docs/demo.png)
## Problem and features
Instead of selling another book, Shelfmark helps rediscover one already at home. Browser-local Tesseract reads a spine photo, with rotation for sideways lettering. Correct the OCR before committing to a list. A TF-IDF similarity score compares your confirmed titles and optional keywords, honours exclusions and explains actual word overlap. If there is no overlap it explicitly uses shelf order. The print layout and downloadable SVG contain the resulting bookmark, not your whole shelf.
## Quickstart
Use the live app or clone and run `npm ci && npm run dev` with Node 22.18+. Photograph two or more legible spines or type titles yourself. Review the list, confirm it, choose a starting book, and make the bookmark.
## Configuration and privacy
No key, external catalogue, analytics or photo upload. The build copies the English OCR model, WASM core and worker from pinned npm dependencies to the same static host. Initial OCR requires downloading these assets. Recognition is imperfect, especially for stylized lettering. Titles alone cannot establish plot or genre. Work stays in memory; save the bookmark before closing.
## Architecture
```mermaid
flowchart LR
  Photo --> OCR --> Review --> OwnedShelf --> Similarity --> Bookmark
```
## Roadmap
Additional OCR languages and locally saved shelf collections.
## Contributing and license
[Contributing](CONTRIBUTING.md) · [MIT](LICENSE) for project code. Tesseract.js, Tesseract core and the English language data retain their respective upstream licenses and notices.

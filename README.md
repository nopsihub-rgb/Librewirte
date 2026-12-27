# LibreWrite
Offline word processor for Linux with DOCX and PDF export. Projects save as `.lwrite`.

## Install
- AppImage: `chmod +x LibreWrite-*.AppImage && ./LibreWrite-*.AppImage`
- Debian/Ubuntu: `sudo apt install ./librewrite_*_amd64.deb`

## Build (Node.js 20+)
`npm install`, then `npm start`, `npm test`, or `npm run dist` (output in `dist/`).
Dependencies: Electron, electron-builder, docx, mammoth.

## Known limits
- DOCX import keeps text, headings, lists, tables and images, but drops most styling and page setup.
- On screen, a paragraph, list or table taller than the space left moves whole to the next page, so breaks can differ from Word and PDF.
- Paste is plain text. Images: PNG, JPEG, GIF.

## Screenshots
Add screenshots here.

## License
MIT

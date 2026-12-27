# LibreWrite
Offline word processor for Linux with DOCX and PDF export. Projects save as `.lwrite`.

## Install

The packages are for 64-bit Intel/AMD (x86_64) computers. If they are listed on the [Releases page](https://github.com/nopsihub-rgb/Librewirte/releases), download one. If not, use **Run from source** below.

### Debian, Ubuntu, Linux Mint, Pop!_OS
```bash
sudo apt update
sudo apt install ./librewrite_*_amd64.deb
```
Then open LibreWrite from the app menu.

### Arch Linux, Manjaro, EndeavourOS (AppImage)
```bash
sudo pacman -S --needed fuse2
chmod +x LibreWrite-*.AppImage
./LibreWrite-*.AppImage
```

### Fedora (AppImage)
```bash
sudo dnf install fuse-libs
chmod +x LibreWrite-*.AppImage
./LibreWrite-*.AppImage
```

### openSUSE (AppImage)
```bash
sudo zypper install libfuse2
chmod +x LibreWrite-*.AppImage
./LibreWrite-*.AppImage
```

### Other Linux
Use the AppImage. It needs FUSE 2 (often called `libfuse2`).

## Run from source (all distributions)

You need Git, Node.js 20 or newer, and npm.

| Distribution | Install the tools |
|---|---|
| Arch | `sudo pacman -S --needed git nodejs npm` |
| Debian, Ubuntu, Mint | `sudo apt install git nodejs npm` |
| Fedora | `sudo dnf install git nodejs npm` |

Check your version with `node --version`. If it is older than 20, install a newer one from [nodejs.org](https://nodejs.org/en/download).

```bash
git clone https://github.com/nopsihub-rgb/Librewirte.git
cd Librewirte
npm install
npm start
```

`npm install` needs an internet connection. The app itself works offline.

## Build the packages
```bash
npm test
npm run dist
```
The AppImage and `.deb` are created in `dist/`.

## Known limits
- DOCX import keeps text, headings, lists, tables and images, but drops most styling and page setup.
- On screen, a paragraph, list or table taller than the space left moves whole to the next page, so breaks can differ from Word and PDF.
- Paste is plain text. Images: PNG, JPEG, GIF.

## Screenshots
Add screenshots here.

## License
MIT# LibreWrite
Offline word processor for Linux with DOCX and PDF export. Projects save as `.lwrite`.

## Install

The packages are for 64-bit Intel/AMD (x86_64) computers. If they are listed on the [Releases page](https://github.com/nopsihub-rgb/Librewirte/releases), download one. If not, use **Run from source** below.

### Debian, Ubuntu, Linux Mint, Pop!_OS
```bash
sudo apt update
sudo apt install ./librewrite_*_amd64.deb
```
Then open LibreWrite from the app menu.

### Arch Linux, Manjaro, EndeavourOS (AppImage)
```bash
sudo pacman -S --needed fuse2
chmod +x LibreWrite-*.AppImage
./LibreWrite-*.AppImage
```

### Fedora (AppImage)
```bash
sudo dnf install fuse-libs
chmod +x LibreWrite-*.AppImage
./LibreWrite-*.AppImage
```

### openSUSE (AppImage)
```bash
sudo zypper install libfuse2
chmod +x LibreWrite-*.AppImage
./LibreWrite-*.AppImage
```

### Other Linux
Use the AppImage. It needs FUSE 2 (often called `libfuse2`).

## Run from source (all distributions)

You need Git, Node.js 20 or newer, and npm.

| Distribution | Install the tools |
|---|---|
| Arch | `sudo pacman -S --needed git nodejs npm` |
| Debian, Ubuntu, Mint | `sudo apt install git nodejs npm` |
| Fedora | `sudo dnf install git nodejs npm` |

Check your version with `node --version`. If it is older than 20, install a newer one from [nodejs.org](https://nodejs.org/en/download).

```bash
git clone https://github.com/nopsihub-rgb/Librewirte.git
cd Librewirte
npm install
npm start
```

`npm install` needs an internet connection. The app itself works offline.

## Build the packages
```bash
npm test
npm run dist
```
The AppImage and `.deb` are created in `dist/`.

## Known limits
- DOCX import keeps text, headings, lists, tables and images, but drops most styling and page setup.
- On screen, a paragraph, list or table taller than the space left moves whole to the next page, so breaks can differ from Word and PDF.
- Paste is plain text. Images: PNG, JPEG, GIF.

## Screenshots
Add screenshots here.

## License
MIT

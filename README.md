# vOS

A local-first planner for Windows and the web. Plan your day, focus on one task at a time and see how your week is going.

[Download for Windows](https://github.com/ShreyazNeu/Dashy/releases/download/v2.0.1/vOS-2.0.1-windows-x64.zip) · [Release notes](https://github.com/ShreyazNeu/Dashy/releases/latest)

![vOS dashboard showing a weekly goal, pinned tasks, deadlines and activity for a field guide project](docs/preview.png)

## Get started

Extract the ZIP and open **vOS.exe** on Windows x64 with Edge WebView2. The app is unsigned, so Windows may show an unknown publisher warning.

Start in **Today** or open **Settings → Guide** for help. Your data stays on your device. Desktop and browser workspaces are separate. Export a backup before switching devices or updating.

## Run locally

With Node.js 24 installed, run the following commands and open [localhost](http://127.0.0.1:4173).

```sh
npm ci
npm run build
npm start
```

## License

The application code is [MIT licensed](LICENSE). Third-party components and artwork retain their own terms. See [UI credits](public/ui-licenses.txt) and [Bachalpsee by Ansgar Scheffold](https://unsplash.com/photos/lake-in-the-middle-of-green-mountains-z_f2JrBRbOg).

<p align="center">
  <img src="public/icon-192.png" width="80" height="80" alt="vOS logo">
</p>

<h1 align="center">vOS Dashboard</h1>

<p align="center">A local-first planner for Windows and the web. Plan your day, run a focus session and review your week.</p>

<p align="center">
  <a href="https://github.com/ShreyazNeu/Dashy/releases/download/v2.1.0/vOS-2.1.0-windows-x64.zip"><strong>Download for Windows</strong></a>
  &nbsp; · &nbsp; <a href="https://github.com/ShreyazNeu/Dashy/releases/download/v2.1.0/vOS-2.1.0-web.zip"><strong>Download for web hosting</strong></a>
  &nbsp; · &nbsp; <a href="#get-started">Setup</a>
  &nbsp; · &nbsp; <a href="https://github.com/ShreyazNeu/Dashy/releases/latest">Release notes</a>
</p>

<p align="center">
  <img src="docs/preview.png" width="960" alt="Today in vOS with a seven-day planner, four sample tasks and a 25-minute focus dial">
  <br><sub>v2.1.0 · Polish — Today in the Alpine workspace.</sub>
</p>

## New in 2.1.0

- Schedule a task with the calendar and time picker, or type the exact minute.
- Press **Ctrl + K**, move through results with the arrow keys and press **Enter** to edit.
- See daily progress at a glance. Finishing one of two tasks now fills half the bar.

## How it works

| Plan | Focus | Review |
| --- | --- | --- |
| Capture tasks in **Today**. Keep unscheduled work in **Backlog** and move it onto the **Calendar** when you’re ready. | Pin your next task, start the timer and mark work complete from the list or board. | Check **History** for completed tasks and compare weekly activity against your goals. |

Choose a work area to separate projects. Rearrange dashboard cards and adjust the look in **Theme Studio**. For keyboard shortcuts and help, open **Settings → Guide**.

## Get started

### Windows desktop

1. [Download the Windows ZIP](https://github.com/ShreyazNeu/Dashy/releases/download/v2.1.0/vOS-2.1.0-windows-x64.zip) and extract it.
2. Open **vOS.exe**. You need 64-bit Windows and Microsoft Edge WebView2. The executable is unsigned, so Windows may show an unknown publisher warning.

### Web hosting

1. [Download the web ZIP](https://github.com/ShreyazNeu/Dashy/releases/download/v2.1.0/vOS-2.1.0-web.zip) and extract it. The site is already built.
2. Upload **everything inside** the extracted folder to the root of a dedicated HTTPS site. Keep `index.html`, `sw.js` and `assets/` together. For example, use `https://planner.example.com/`. A subfolder such as `/Dashy/` won’t work with this build.
3. Open the site online once to cache the app. Each browser keeps its own workspace. Hosting the files does not sync tasks between devices.

For a local preview, run `python -m http.server 8000 --bind 127.0.0.1` from the extracted folder with Python 3, then open [vOS on port 8000](http://127.0.0.1:8000/). Opening the HTML file directly won’t work.

## Where your data lives

Windows uses local SQLite. The web app stores tasks in the browser profile for that site. Changing the browser, domain or port opens a separate workspace. No account or database server is required.

Before upgrading or moving, use **Settings → Backup → Export JSON**. Standard backups exclude images, Studio designs and running timers. Keep backups private.

<details>
<summary><strong>Build the web app from source</strong></summary>

With Node.js 24 installed, run these commands in the repository folder.

```sh
npm ci
npm run build
npm start
```

Open [the local app](http://127.0.0.1:4173/). For static hosting, deploy the contents of `dist/` using the steps above.

</details>

## License

The application code is [MIT licensed](LICENSE).
Third-party components and artwork retain their own terms.

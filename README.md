# vOS 2

A local-first planner for Windows and the web. Organize today’s work, schedule tasks across a calendar, run a focus timer and review completed work. The custom dashboard brings together goals, tasks, deadlines and activity.

## Get started

1. For a Windows release, extract the archive and open vOS.exe. Windows x64 and the Edge WebView2 runtime are required.
2. Choose All tasks or a work area. Add a task under Today. Use Quick add for subtasks, labels, priority or a deadline.
3. Open Calendar to plan a day and History to review completed tasks. The four-square control opens the customizable dashboard.
4. Open **Settings → Guide** for keyboard controls, scheduling, customization, storage and recovery.

## Keep a backup

Records stay in the current desktop profile or browser site. The two editions do not sync. Before an update, use Settings → Backup → Export JSON and keep the file private. Standard JSON excludes images, Studio designs and active timers. A migration archive includes additional media but cannot be restored through the standard JSON importer. Review the restore preview and download a recovery copy before replacing records.

## Build from source

Use Node.js 24 with npm. Run these commands from the project directory.

~~~sh
npm ci
npm run lint
npm run build
npm start
~~~

Open [the local dashboard](http://127.0.0.1:4173). Development mode uses npm run dev and a separate browser storage origin.

For the Windows executable, install Rust with the Windows MSVC toolchain, Visual Studio C++ Build Tools, the Windows SDK and WebView2. Run npm run desktop:build. Use the normal release output. The desktop app keeps its existing storage identifier so that updates can reopen the same workspace.

## Accessibility

Use Tab and Shift+Tab to navigate, Enter to activate, Space to toggle switches and Escape to dismiss dialogs. Ctrl+K opens task search. Under Appearance, set Motion intensity to Off or enable reduced motion in system settings.

## Credits

The interface uses React, TypeScript, Tailwind CSS, Lucide, React DayPicker, Dexie and Tauri. See [interface notices](public/ui-licenses.txt) for the adapted Hairline UI and Iconaut components. The light background is [Bachalpsee by Ansgar Scheffold](https://unsplash.com/photos/lake-in-the-middle-of-green-mountains-z_f2JrBRbOg).

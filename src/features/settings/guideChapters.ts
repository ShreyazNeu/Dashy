export const chapters=[
  ['First run and storage',[
    'Choose a work area or All tasks. Start on Today. If a task seems missing, check the area, date and filters before restoring a backup.',
    'The Windows app stores core records in a local SQLite database. The web version uses the current browser profile and site address. The two workspaces do not sync. Back up before changing devices, profiles or versions.'
  ]],
  ['Plan today and work through the backlog',[
    'Pick a day in Today, enter a task and add a time only if it has a deadline. Use Quick add for priority, estimates, tags and subtasks. Open Backlog to find unfinished tasks without a date and tasks carried over from earlier days.',
    'Today keeps unsaved titles and times together as you change dates. Each area has separate drafts for the day plan and Backlog. Return to the same area to continue typing. Save before closing or reloading the app.',
    'Use Schedule or Reschedule to move a task. A day without a time is a plan. A timed deadline uses the system time zone. Clearing the schedule returns an open task to the backlog. Start a Focus session when you are ready to work.'
  ]],
  ['Tasks, areas and labels',[
    'Open Tasks and choose All, Today, Week, Backlog or Someday. Filters narrow the results. Choose a specific work area to use its stages and board. Change the stage from the row or the details panel if dragging is inconvenient.',
    'View details brings the selected task into focus. Use the pencil to edit, the pin for dashboard focus, or the checkbox to complete or reopen. Delete asks for confirmation and removes subtasks too. There is no trash folder.',
    'In Settings open Work areas to manage stages and charts. Under Fields & labels, renaming a label changes matching tasks. Reusing an existing name merges the labels. Hidden custom fields keep their stored values.'
  ]],
  ['Calendar and scheduling',[
    'Switch between Month and Week. Select a date to see its agenda, planned minutes and capacity. A task chip opens that task. Quick add from Calendar starts on the selected date.',
    'In the editor, choose a date, hour and minute and press Apply. Save task commits the change. Cancel closes the picker without applying. If a local time is unavailable during a clock change, choose another minute.'
  ]],
  ['History and progress',[
    'Complete a task, then open History. Choose a period and search by title. Compare completions, active days, the seven-day chart and timeline. The current area limits what you see. Reopening a task removes it from completed results.',
    'The dashboard progress range and weekly target are separate settings. Check Home cards and Focus & goals if their counts differ from the History period.'
  ]],
  ['Dashboard and appearance',[
    'Open the four-square button for Custom dashboard. Use Customization to edit the layout, change appearance or open Theme Studio. Save the layout separately from a named theme.',
    'Appearance sets the workspace mode, static wallpaper, accent, card finish and motion intensity. Studio previews individual cards. Select a card, adjust the finish and check contrast before saving. Reset card removes its override. Dashboard overview controls the clock and summaries.',
    'For less animation, choose Off under Motion intensity or enable reduced motion in the operating system. Use Tab and Shift+Tab to move, Enter to activate, Space to toggle a switch and Escape to leave a dialog. Ctrl+K opens task search.'
  ]],
  ['Backup, restore and updates',[
    'Use Settings → Backup → Export JSON. Keep the file somewhere private outside the app. Standard JSON excludes Studio designs, images and live timer state. A migration archive is separate and cannot be restored through Import JSON.',
    'To restore, choose Import JSON, review the counts and download a recovery copy first. Replace all data replaces the current workspace records. It does not merge them. If another window changed the data, start the review again.',
    'Before updating Windows, export a backup, close vOS and replace the executable. Keep the previous executable and backup until tasks and settings have been checked. A fresh browser profile or different site address opens separate storage.'
  ]],
  ['How vOS works',[
    'React and TypeScript connect the workspace. Tailwind CSS and shared style tokens control layout, typography, focus and contrast. Lucide supplies most icons. Iconaut supplies search and calendar paths. The overview switches adapt Hairline UI.',
    'React DayPicker powers both date dialogs. Dexie and its React hooks keep browser records and saved designs current. The Tauri bridge connects the Windows WebView2 interface to Rust and SQLite through rusqlite. Serde handles the data exchange.',
    'Vite builds the interface. The browser edition uses the PWA plugin and Workbox to cache the app shell. CSS and browser view transitions animate navigation, selection and theme changes. No continuous background renderer is required.'
  ]]
] as const

# Daymark for Android and iOS

## Android release 1.6.1

Android version code 8 uses the store profile for Google Play. The native calendar reader requests read access only. Ringing alarms keep their notification controls and no longer request automatic full-screen access. Artwork is compressed and unused scenes are removed.

- [Watch the launch film](https://vinay10000.github.io/daymark/#film) or [download the MP4](docs/Daymark-Launch.mp4)
- [Store graphics](docs/Play-Store/) and [screenshot gallery](docs/Daymark-Store-Preview.jpg)
- [Privacy policy](https://vinay10000.github.io/daymark/privacy/), [support](https://vinay10000.github.io/daymark/support/) and [terms](https://vinay10000.github.io/daymark/terms/)
- [Listing copy](release/LISTING.md), [Play Console instructions](release/PLAY-CONSOLE.md) and [device test plan](release/TESTING.md)

Run `npx eas-cli@latest build --platform android --profile store` for a signed Android App Bundle. Use the production profile for a directly installable APK. Keep signing and submission credentials outside the repository. The website is served from docs on main. The site and store materials are excluded from EAS uploads.


See [the recording walkthrough](RECORDING.md) for feature locations, platform limitations and the device checklist.

Daymark is an Expo SDK 58 React Native planner. It starts empty, works offline and has no paid services built in. Illustrations are bundled with the app. No image model, API key or connection is needed at runtime.

## Focus and Today update

- Open **Focus → Scenery** to choose Sunrise lake or Aurora cabin and an atmosphere. Clouds, Rain, Fireflies and Snow animate in the preview and during a session. Still turns weather effects off. The system Reduce Motion preference takes precedence.
- Use **Pause** or **Resume** at the bottom of a session. The down arrow minimizes it. **End** asks for confirmation and resets the timer without adding a completed session.
- Open **Today → sliders icon** to show, hide or reorder Week calendar, Up next, My tasks and Daily habits. Choose **Save layout** to keep changes. To undo customizations, choose **Restore default layout** and save.
- Section moves, day selection, timer state changes and scenery choices have brief visual feedback.

## Source guide

The Expo entry point in `index.js` registers `App.js`, which loads fonts and local data. The app retains the existing storage key, app identifiers and planner format.

| Path | Responsibility |
| --- | --- |
| src/navigation | Planner state, tab switching and sheet composition |
| src/screens | Today, Plan, Focus and Habits |
| src/features | Feature-specific components, selectors and hooks |
| src/domain | Data validation, calendar calculations, tasks, habits and rewards |
| src/hooks | Persistence, app clock, reminders and widget lifecycle |
| src/services | Notifications, audio, device feedback and backups |
| src/ui and src/i18n | Shared controls, typography, theme, motion and translations |
| modules/daywidgets | Native Android integration |

Run `npm ci` followed by `npm test`. Run `npx expo export --platform android --platform ios` to check production JavaScript bundles. Verify animation smoothness, large text, safe areas and touch targets on a device before distribution.

## What changed in 1.6

Daymark pairs Fraunces headings with DM Sans by default. Choose a different typeface under Appearance to use it throughout the interface. The navigation, calendar, task lists, timer, habit charts and sheets share updated light and dark themes. The production APK uses Android version code 7.

## What changed in 1.5

- Start a session from Focus or tap the play icon on a task. Tap the bottom control to pause or resume. The top left arrow minimizes the timer. Reopen it by tapping the Focus landscape or the running timer banner.
- Choose Sunrise lake or Aurora cabin under Scenery. Music is off by default. Tap the top right sound control to change it. The app remembers your choice and plays its bundled 96-second instrumental loop while the session screen is open and running. Leaving that screen stops the music. The countdown continues when minimized.
- In Habits → Insights choose a 7-, 14- or 30-day window, filter by habit and tap a bar to inspect a day. A dash means no goals are counted for that period. The annual heatmap, month comparison and personal records follow the chart.
- Settings → Backup retains JSON export and restore. Online sync and automatic network transfers were removed. The app attempts to remove the old endpoint settings on launch. Copies already saved on a remote server remain there.
- App lock uses an on-screen keypad for setup, removal and unlock. The four dots show how many digits you entered. Use the delete key to correct mistakes.

## What changed in 1.4

- In Plan → Tasks, create a project to open its empty list. Quick entry and + both add tasks to that project. Tap the current list name and look under Projects to reopen a saved list.
- Quick drafts stay with their lists during the session. Timeline uses its selected date. Deleting a project with its tasks preserves hidden timeline entries and clears a removed Focus target. Undo restores the target.
- Android widgets use new light and dark layouts with a timeline, weekly progress bars and a streak grid. The streak calculation now checks missed days and weekly boundaries.
- See [the logic audit](AUDIT.md) for reproduction steps, test coverage and remaining issues.

## What changed in 1.3

- The center + creates a task or habit. The save button stays fixed while you scroll through the editor. Tap any detail row to change its value. Collapsing the row keeps the draft.
- In Plan → Tasks, tap the list name to switch between filters and projects. Select Dates for inline quick entry. Timeline puts calendar import, copying, sharing and day hours in the three-dot menu.
- In Habits, tap the view name to choose Last 7 days, Weekly, Measure, Tick or Grid. The same menu has category filters, ordering and archives. Tap a habit title or its three-dot menu to log notes, reset an amount, edit the habit or open its history.
- In Focus, tap Scenery to switch backgrounds. Swipe the duration row to see more choices on small phones.
- Settings groups appearance, planner defaults, reminders, alarms, celebrations, app lock and data tools. Use Backup to export a JSON backup.
- Presses, selection changes, completion marks, progress bars and opening sections animate. The system Reduce Motion preference disables these effects.

## Get started

Choose your appearance in the welcome tour. Skip and Start fresh both open an empty planner on first launch. Replaying the tour from Settings preserves your records. The app uses the phone clock and your local calendar date. The files ending in .test.js and fixtures.testdata.js are for automated tests only and are excluded from the production upload.

- Today lets you switch weeks and choose a day. Use + to create a task, tap its title to reschedule or add notes, and tap its circle to complete it. Subtasks go on separate lines. Completing the last step completes the parent. The next repeat is created on completion.
- Plan searches tasks, projects and notes. Switch to Timeline to find gaps, move a timed item or display the day's phone calendar events. Dragging a habit changes its daily time. Calendar access is on demand and read-only in the app. Share opens the system share sheet.
- Focus starts from a task or the Open focus screen. Choose a landscape, set 1 to 120 minutes, and start or pause. Elapsed sessions are recorded when Daymark resumes.
- Habits supports Check, Measure, Time and Quit. For measurements enter a daily goal and unit. Timed habits use seconds and a stopwatch. Set a target below seven days for a weekly streak. Use the log to add a note, record a slip or skip a day.

## Streaks and Insights

Open Habits → Insights for a rolling 365-day heatmap. Scroll horizontally to see earlier weeks. Choose All habits or a single habit. Each cell represents a local date. The darkest intensity in light mode and brightest in dark mode indicate full completion. Partial measurements count toward color intensity. The completion percentage counts only met goals. Skipped dates and days before each habit's first eligible date are excluded. With no eligible records the percentage is blank. Tap a square to see details, then a habit to edit that date.

The comparison uses the same number of days in each month, limited to the shorter month. Personal records show the best day in the past year and each habit's current and longest streak. A new record can unlock a medal and a haptic celebration, once per milestone. Weekly goals use weeks for awards. The Grid tab keeps the compact 14-week view. Tap a habit in Grid for a monthly calendar, totals and journal.

## Android home screen

Open Daymark once. Long-press your Android home screen, choose Widgets, and find Daymark. Add Plan Timeline, Habit Progress or Habit Card. The older Habits and One habit options are also available. Each widget has independent controls.

- Tap a row to complete or reopen it. An active stopwatch opens the app for logging. For a measurement, tapping the main row toggles between the goal and zero.
- Use ‹ and › to page lists or choose one habit. Add multiple One habit widgets to track different habits. Measurements offer plus and minus one unit. Timed habits adjust by one minute. A simple habit shows seven days of history.
- Tap the hills or the badge to cycle between app colors, dark and light. Tap the title to open Daymark.
- Changes persist in a native queue when Daymark is closed. The launcher updates immediately. The app reads pending changes at unlock, on resume and about every 1.2 seconds while active. Open Daymark each morning to load that day's items. Statistics, recurring tasks, reminders and backups reconcile when the app runs. Widgets hide their content and disable edits when a PIN is set. The widgets require a native Android build.

## Private data

Settings controls fonts, text size, theme, startup tab, week start, rollover, lock, notifications and backup. Daymark stores planner data locally using AsyncStorage. The PIN gates the interface and is stored separately in device secure storage. It does not encrypt the planner or JSON exports. Protect your backups and system notification previews.

Export JSON before uninstalling or changing phones. Restore replaces local planner data and disables notifications. Old Daymark backups can contain older example records. The app does not generate new ones.


The app schedules up to 50 timed task and habit reminders with a two-week lookahead for habits, plus a focus alert. Reopen the app to refresh the queue. Snoozing schedules a separate alert after the chosen interval, initially ten minutes. Android native ringing alarms use a separate queue of up to 100 events. Custom sound files stay on the importing device. Delivery depends on phone permissions and battery settings.

## Rebuild

Extract into a short path. Use Node.js 24 and npm. The app is linked to the owner's Expo project. Retain that project, Android package ID and signing key for installable updates. This release uses Android version code 8. Keep modules/daywidgets in the project.

    npm ci
    npm test
    npx expo-doctor
    npx eas-cli@latest build -p android --profile production

The production profile requests a signed standalone APK with internal distribution. The store profile requests an Android App Bundle. EAS uploads source and requires account access and build quota. Neither profile publishes the app automatically. Test native permissions, notifications, widget actions, secure storage, biometrics and calendar display on a real phone. The automated tests mock native services.

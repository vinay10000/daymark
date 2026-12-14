# Daymark 1.2 · Recording walkthrough

This historical comparison describes the 1.2 baseline. See README.md for navigation changes in 1.3.

The 5 minute 23 second Android recording supplied the feature reference. Daymark keeps Today, Plan, Focus and Habits, its landscapes, original default colors and typography. New controls use those same components. The original 1.1 source is unchanged.

| Recording | What to try in Daymark |
| --- | --- |
| 0:03–0:37 | Habits → Weekly shows the configured week. Tap a habit name in Week to edit or archive. Open Insights on a card for the monthly calendar, dated timeline, notes, milestones and scheduling. Select a date to backfill, reset or add 1, 5 or 10 units. |
| 0:39–1:25 | Add habit supports check, quit, measurement and timed goals, daily counts and days per week. Pick a category or type your own. Choose an icon, emoji and color. Add daily reminders independently of timeline placement. |
| 1:27–1:41 | Measure shows seven weeks with daily amounts, totals, reset and increment. Tick shows checkable heatmaps. Weekly includes both kinds. The existing Week and Grid views remain available. |
| 1:43–2:17 | Plan → Timeline includes week navigation, wake and wind-down checks, available gaps, calendar display, copy to tomorrow and sharing. Tap a gap for an existing task, a timeline-only task, a note or a new list task. The editor accepts exact times and duration presets. Overlaps appear in chronological order. |
| 2:19–3:05 | Plan → Tasks → Dates groups seven dates at a time. Jump earlier, later or to today, group by priority or project, add an item inline and complete subtasks. The last completed step finishes the parent. Completed groups can be reopened. |
| 3:07–4:03 | The task editor includes dates, duration, reminder leads, repeat cadence, project, four priorities, subtasks and full-screen notes. Monthly and yearly repeats keep the original day where possible. Custom repeat uses an interval in days. The next instance appears on completion. |
| 4:05–4:17 | Completing today's last task opens a share preview with an edit option. Plan → Tasks → All supports search, quick entry and expandable completed items. |
| 4:19–4:39 | Settings adds optional accents, six additional bundled typefaces, weight choices, a searchable language picker, week start and a specific opening habit view or timeline. English remains the default. Translations cover dates and selected controls, with broader coverage in Spanish and Hindi. Some labels and messages stay in English. |
| 4:41–4:57 | Settings → Local reminders controls delivery. Daily reminders includes check-ins, morning/evening planning, weekly review and task defaults. Alarms offers Android permission links, six tones, vibration, gradual volume, snooze, ring duration and a five-second test. Enable ringing and select Alarm on individual reminders. Without access the scheduler uses notifications. |
| 4:59–5:11 | Celebrations includes confetti, volume, three tick sounds, two fanfares and imported audio. Settings also includes archive recovery, replay, app lock, local privacy information, a copyable installation ID and feedback sharing. |
| 5:13–5:23 | Add Plan Timeline, Habit Progress and Habit Card from the Android launcher. Plan Timeline displays time ranges, durations and checkmarks. Habit Progress shows the selected measurement, current week, total, reset and increment. Habit Card shows streak, history and a check-off. Use the arrows to change selection. |

## Scope and verification

The recording shows the widgets at rest. The reset, increment, check-off and paging behavior was inferred from their visible controls. Daymark uses its own sounds and artwork. The reference app’s subscription, sale banner, customer account, store rating, developer contact and hosted roadmap are not connected. No pricing or locked features were added. The language picker is a partial localization. The layouts use Daymark's existing controls and differ from the recording.

All 32 automated tests passed, including archive recovery, date grouping, inline completion, measurement logging, monthly repeats, widget data and notification scheduling. Expo Doctor passed 20 checks. Android prebuild and Android and iOS production JavaScript exports succeeded. Android resource compilation and linking, Expo module discovery, and a separate Kotlin compilation of the widget providers and alarm classes succeeded. The isolated Kotlin check excluded the Expo bridge. No signed application was built. Native permissions, launcher rendering, sound playback and lock-screen behavior still require a device.

## Device checks

1. Back up the existing planner before installing an update signed with the same Android key. Check that older tasks, history and artwork survive the update.
2. Create a water measurement with a goal of eight glasses and a running check. Add all three widgets. Close the app, increment, reset and check off. Reopen and compare totals and history. Reopen Daymark each morning to refresh the date.
3. Enable local notifications and alarms. Grant exact alarm access and optionally allow lock-screen display. Test Stop and Snooze, then repeat with a timed task. Delivery depends on Android permissions, alarm volume and device settings.
4. Change week start, backfill a previous date, archive and restore a habit, complete a recurring task and check its next date. Verify that sharing only starts after pressing Share.
5. Enable a PIN and confirm the launcher hides widget contents. On iOS use local notifications. The native widgets and persistent ringing service are Android-only.

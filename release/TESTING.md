# Android release test plan

## What has been checked

Automated testing covers planner logic and rendering with mocked native services. The UI review used a React Native Web harness with sample data, including a narrow viewport with larger text. This is separate from installing the Android release. The prior 1.6.0 APK is a different build.

## Before production

Use Play internal testing with a clean install and an update over an existing installation. Export any real planner before testing. Record Android version, device, app version, reproduction steps, expected behavior and actual result without copying private data. Keep private test notes outside the public repository.

| Area | Procedure and expected result |
| --- | --- |
| Startup | Start in airplane mode. Skip and complete onboarding separately. A clean install has no example tasks. Close and reopen after adding a task. |
| Updates | Compare installed signing certificates before updating. Verify planner, PIN, sound settings and widget state survive an in-place update. |
| Planner | Enter dates across a month boundary. Check repeat, undo, checklist, search, grouping, timeline drag, gaps and day rollover. |
| Calendar | Cancel disclosure and deny permission separately. Verify planner still works. Grant read access, display a recurring event and an all-day event, then verify the original calendar is unchanged. Revoke permission and retry. |
| Focus | Start from Today, a task and Focus. Test small and large text sizes, dark and light modes, TalkBack, Reduce Motion, audio interruptions, backgrounding and completion. Confirm Pause, Resume, Minimize and End remain reachable. |
| Habits | Log and undo a habit. Check weekly and numeric goals, history, streaks, Insights and year view. |
| Layout | Reorder and hide sections, close and relaunch, then restore defaults. |
| Notifications | Try denial, grant, snooze, cancellation, reboot and local clock changes. Check reminder delivery when the app is closed. |
| Alarms | Deny exact access and confirm standard reminders. Grant access and run the five-second test. While locked, confirm notification controls, sound, vibration, Stop, Snooze and timeout. Confirm there is no automatic full-screen takeover. |
| Widgets | Add each widget, resize, change a habit and verify synchronization including after the PIN lock is enabled. |
| Lock and export | Test PIN creation, failures, background lock and biometrics. Export and restore dummy records, reject corrupt JSON and check that restore turns reminders off. Inspect shared content for accidental disclosure. |
| Privacy | Confirm links resolve in the system browser. Observe release traffic during launch, idle, calendar, timers and export. Verify SDK behavior before final Data safety answers. |
| Distribution | Check Play’s pre-launch report, accessibility, startup, crashes, ANRs and 16 KB page compatibility. Compare all eight marketing images with the installed screens. |

## Closed test invitation draft

I’m testing Daymark, an offline planner for Android. If you would like to help, use the Google Play opt-in link below with the invited Google account, install the test version through Play and stay opted in for the full 14 days. Please try the app during your normal routine. Tell me what worked, where you got stuck and what you expected. Use sample tasks for screenshots and never share your PIN or backup. You can leave the test whenever you choose.

Insert the Play opt-in link and a private feedback channel before sending.

## Feedback record

Track participation and consent privately. Use a tester alias, dates opted in, device, Android version, tasks attempted, feedback, issue reference, fix version and retest result. For the production-access application, summarize actual usage, recruitment, feedback and changes. Do not report simulated or automated activity as real testers.

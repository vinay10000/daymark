# Daymark 1.5 logic audit

## Fixed in build 5

- **Project creation.** Saving created the project while the old list and search stayed active. Saving now clears search and opens the project. Both task entry paths use it. The project remains available after relaunch.
- **Quick entry.** Changing projects could carry unfinished text into the wrong project. Each list now has its own draft during the session.
- **Timeline.** Creating a task could use the wrong date and inherit a project hidden on the Tasks tab. Creation now follows the selected Timeline day.
- **Project deletion.** Deleting a project with its tasks could also remove hidden timeline entries and leave Focus pointing to a deleted task. Those entries survive, the invalid target clears and Undo restores it.
- **Today.** Hidden notes no longer produce a task indicator for an otherwise empty day.
- **Widget streaks.** A missed day could leave the previous streak visible. Weekly streaks could also lag when a check-in crossed a target. The widget snapshot now accounts for both cases.

## Fixed in build 6

1. The checklist editor matches duplicate names in their original order. Completing only the first Call and then adding another line keeps the second Call unchecked.
2. Saving a journal entry on a skipped Check habit only updates the note. It preserves the skip and the logged value.
3. Editing a measured target recalculates today using the amount already recorded. Increasing the goal from 8 glasses to 10 keeps the 8 glasses and clears the completion. Prior days keep their original status.
4. PIN entry uses its own keypad within a scrollable layout so the phone keyboard stays closed.

## Verification

All 50 automated tests passed across five suites. Expo Doctor passed all 20 checks. Android and iOS bundles exported with both new backgrounds and the music file. Native services are mocked in application tests. Audio playback, launcher widget rendering, biometric prompts and physical keyboard behavior have not been verified on a phone.

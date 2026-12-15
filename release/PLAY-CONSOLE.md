# Daymark • Play Console handoff

## Before the first upload

1. [Register in Play Console](https://play.google.com/console/signup) under the actual publisher. Set up the payments profile, pay the registration fee and complete identity, contact and Android device verification as prompted. Supply a public support email. Confirm the developer name and privacy contact on the published site.
2. Create an app using the [listing draft](LISTING.md). Confirm pricing, intended users, distribution countries and app ownership. Reserve the package app.daymark.offlineplanner for this project. Keep app signing secrets and Play credentials out of the repository.
3. Decide on Play App Signing **before the initial release**. If existing sideloaded installations must update directly, import the existing app signing key using Play Console’s encrypted key transfer process. Google’s default generated signing key can produce a different installed certificate even when Expo signs the upload with the old key. Compare the Play app signing certificate with the earlier APK. Back up the EAS keystore and passwords to an encrypted owner-controlled vault. Use a separate upload key if configured and update EAS credentials accordingly. Do not uninstall an existing copy before exporting its planner.
4. Create an internal test release in Play Console and manually upload the signed store bundle. Check App Bundle Explorer for version 1.6.1, code 8, target SDK 36, supported devices and any warnings. Check the pre-launch report and run [device tests](TESTING.md). Never upload the earlier APK as the bundle.
5. Complete the store listing, privacy link, countries and every App content form. Check the final Play-generated APKs and SDKs against the draft answers below. Resolve console warnings before expanding testing.
6. For a new personal account, run closed testing with at least 12 testers continuously opted in for 14 days. Internal testing does not count. Recruit extra testers in case of dropouts. Ask them to use the app and record actual feedback. Apply for production access from the dashboard once eligible. Provide the real results and changes made.
7. After access is approved, promote the tested artifact to production. If code changes, increment versionCode, rebuild and test the new artifact. Confirm availability, review the release summary and send changes for review. Monitor Android vitals, feedback, policy status and crash reports.

## App content and Data safety draft

These are recommendations based on this release’s source. The publisher must review the actual app, SDK behavior, target audience, website, policies and business practices before certifying.

| Console area | Suggested response or check |
| --- | --- |
| Access | No account or paid access. Skip onboarding or tap Start fresh. A PIN is optional and is set by the user. Calendar and notification requests can be denied. |
| Ads and advertising ID | No in-app ads or advertising ID use found. Check the bundle manifest and the Play SDK report. |
| Audience and rating | Productivity app. Select the real intended ages and answer the IARC questionnaire using the final build. Do not infer a rating from this draft. |
| Health | General user-defined routines, timing and quantities. No medical advice, diagnosis or Health Connect integration. Review actual features and promotional claims before selecting the health declaration. |
| Other declarations | No news publishing, government affiliation or financial services in this build. Complete any regional or trader-status forms according to the publisher’s real circumstances. |
| Data safety | Candidate answer is no developer collection or sharing through the app, subject to confirming release traffic, third-party SDKs and user-initiated transfer exemptions. Data processed exclusively on the device is generally outside the collection definition. User-directed shares and backup destinations must be evaluated separately. |
| Data deletion | No Daymark accounts. Users can remove individual records or clear Android app storage. They manage exported copies separately. No developer server stores planner data. |
| Security | Device-local planner and secure-store PIN. The UI lock does not encrypt the planner or exported JSON. Do not claim end-to-end encryption. |
| Support and website | GitHub Pages receives ordinary web requests. GitHub issues are public. Never request a backup, calendar contents or PIN in a public issue. |

## Permission review

- **Calendar**. The user chooses Plan → Timeline → Timeline options → Calendar. After a disclosure and permission, Daymark reads event titles, times and all-day status for one day. A shared timeline can contain those details. Test refusal as well as approval.
- **Notifications and exact alarms**. Users explicitly configure reminders. Android special access uses SCHEDULE_EXACT_ALARM for optional ringing alarms. Standard reminders are the fallback when access is absent. Check denied access, device reboot, clock changes and manufacturer restrictions.
- **Foreground service**. RingService uses mediaPlayback for user-scheduled audible alarms. It starts when the selected alarm fires, plays the chosen local tone, shows an ongoing notification and stops on Stop, Snooze or the selected timeout. It does not play focus music in the background. Automatic full-screen intents have been removed.
- **Draft service justification**. A user enables an alarm and selects the time for a task or habit. When it is due, audio must remain audible while the app is in the background. Deferring playback would miss the time the user selected. The ongoing notification lets the user stop or snooze the sound. The service ends automatically after the selected interval if there is no response.
- **Evidence needed**. Record an actual Android device with non-sensitive test data. Show notification permission, Settings → Alarms → Enable alarms, exact alarm access, tone and duration. Schedule a task with ringing enabled, show the time, leave the app and capture the alarm starting, its notification, Snooze and Stop. The five-second test button is useful for a rehearsal. Provide an accessible demonstration URL in the relevant declaration. The marketing film is unsuitable for this. Confirm that the chosen foreground-service use case is accepted before rollout.
- **Other access**. Android handles optional biometric authentication. The app uses a system picker for JSON and sounds. Check the final manifest for any newly merged permissions after dependency changes.

## Official references

- [Registration](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) and [new personal account testing](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)
- [Play App Signing](https://developer.android.com/studio/publish/app-signing) and [Expo first upload](https://docs.expo.dev/submit/android-manual/)
- [User data](https://support.google.com/googleplay/android-developer/answer/10144311?hl=en) and [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en)
- [Foreground services and full-screen intents](https://support.google.com/googleplay/android-developer/answer/13392821?hl=en)

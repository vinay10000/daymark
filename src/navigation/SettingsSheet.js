import React from "react";
import { useTheme, between, grow } from "../ui/theme";
import { Sheet } from "../ui/Sheet";
import { Reveal } from "../ui/Motion";
import { SettingsIndex } from "../features/settings/SettingsIndex";
import { Preferences } from "../features/settings/Preferences";
import { View, Switch, Alert } from "react-native";
import { T } from "../ui/Typography";
import { requestAlerts } from "../services/alerts";
import { Choices, CTA } from "../ui/Controls";
import { MoreSettings } from "../features/settings/MoreSettings";

function SettingsSheet({
  sheet,
  close,
  show,
  db,
  patch,
  setTour,
  exportDB,
  restore,
}) {
  const { muted, ink } = useTheme();
  return (
    <>
      {sheet?.kind === "settings" && (
        <Sheet
          title={sheet.section || "Settings"}
          close={close}
          back={sheet.section ? () => show({ kind: "settings" }) : undefined}
        >
          <Reveal key={sheet.section || "index"} style={{ gap: 14 }}>
            {!sheet.section && (
              <SettingsIndex
                db={db}
                select={(section) => show({ kind: "settings", section })}
              />
            )}
            {["Appearance", "Planner", "App lock", "About"].includes(
              sheet.section,
            ) && (
              <>
                <Preferences
                  section={sheet.section}
                  db={db}
                  patch={patch}
                  replay={() => {
                    close();
                    setTour("replay");
                  }}
                />
              </>
            )}
            {sheet.section === "Daily reminders" && (
              <>
                <View style={between}>
                  <T b style={grow}>
                    Local reminders
                  </T>
                  <Switch
                    value={!!db.alerts}
                    onValueChange={async (a) => {
                      if (!a) return patch({ alerts: false });
                      if (await requestAlerts()) patch({ alerts: true });
                      else
                        Alert.alert("Allow notifications in device settings");
                    }}
                  />
                </View>
                <T s={13} c={muted}>
                  Get alerts for timed habits, tasks and focus sessions. Use the
                  notification action to snooze.
                </T>
                <T b>Default reminder</T>
                <Choices
                  items={["Off", "At time", "5m", "15m", "1h", "1d"]}
                  value={db.defaultAlert || "At time"}
                  on={(defaultAlert) => patch({ defaultAlert })}
                />
              </>
            )}
            {sheet.section && (
              <MoreSettings section={sheet.section} {...{ db, patch }} />
            )}
            {sheet.section === "Backup" && (
              <>
                <T c={muted}>
                  Your data lives on this device. Save a copy before
                  uninstalling. Restoring a backup replaces your data and turns
                  off reminders.
                </T>
                <CTA title="Export JSON backup" n="share" on={exportDB} />
                <CTA
                  title="Restore backup"
                  n="download"
                  bg={ink}
                  on={restore}
                />
              </>
            )}
          </Reveal>
        </Sheet>
      )}
    </>
  );
}
export { SettingsSheet };

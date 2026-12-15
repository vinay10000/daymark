import React from "react";
import { View } from "react-native";
import { SectionTitle, Line } from "../../ui/Controls";

function SettingsIndex({ db, select }) {
  const groups = [
    [
      "Personalize",
      [
        ["Appearance", "sun", db.theme || "System"],
        ["Planner", "calendar", db.open || "Today"],
        ["Celebrations", "award"],
      ],
    ],
    [
      "Notifications",
      [
        ["Daily reminders", "bell", db.alerts ? "On" : "Off"],
        ["Alarms", "clock", db.alarmOptions?.enabled ? "On" : "Off"],
      ],
    ],
    [
      "Your data",
      [
        [
          "Archived habits",
          "archive",
          db.habits.filter((h) => h.archived).length,
        ],
        ["App lock", "lock"],
        ["Backup", "hard-drive"],
      ],
    ],
    ["Help", [["About", "info", "Daymark 1.6.1"]]],
  ];
  return (
    <View>
      {groups.map(([title, entries]) => (
        <View key={title} style={{ marginBottom: 12, gap: 3 }}>
          <SectionTitle>{title}</SectionTitle>
          {entries.map(([name, icon, detail]) => (
            <Line
              key={name}
              {...{ name, icon, detail }}
              on={() => select(name)}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

export { SettingsIndex };

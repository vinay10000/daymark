import * as SecureStore from "expo-secure-store";
import React, { useState, useEffect } from "react";
import { pinKey } from "../../services/storageKeys";
import { SectionTitle, Choices, Fold, CTA } from "../../ui/Controls";
import { T } from "../../ui/Typography";
import { AppearanceOptions } from "./AppearanceOptions";
import { tabs } from "../../navigation/tabs";
import { View, Switch } from "react-native";
import { between, grow } from "../../ui/theme";
import { Pin } from "../security/Pin";

function Preferences({ db, patch, replay, section }) {
  const [pin, toggle] = useState(false),
    [has, set] = useState(false);
  useEffect(() => {
    SecureStore.getItemAsync(pinKey)
      .then((x) => set(!!x))
      .catch(() => {});
  }, []);
  return (
    <>
      {section === "Appearance" && (
        <>
          <SectionTitle>Theme</SectionTitle>
          <Choices
            items={["System", "Light", "Dark"]}
            value={db.theme || "System"}
            on={(theme) => patch({ theme })}
          />
          <T b>Text style</T>
          <Fold name="Typeface" icon="type" detail={db.font || "DM Sans"}>
            <Choices
              items={[
                "DM Sans",
                "Native",
                "Mono",
                "AtkinsonHyperlegible",
                "Chivo",
                "Inter",
                "Manrope",
                "Outfit",
                "RedditSans",
              ]}
              value={db.font || "DM Sans"}
              on={(font) => patch({ font })}
            />
          </Fold>
          <Choices
            items={["90%", "100%", "115%", "130%"]}
            value={Math.round((db.scale || 1) * 100) + "%"}
            on={(v) => patch({ scale: parseInt(v) / 100 })}
          />
          <AppearanceOptions {...{ db, patch }} />
        </>
      )}
      {section === "Planner" && (
        <>
          <T b>Open on</T>
          <Choices
            items={tabs}
            value={db.open || "Today"}
            on={(open) => patch({ open })}
          />
          {db.open === "Habits" && (
            <Choices
              items={["Week", "Grid", "Measure", "Tick", "Weekly"]}
              value={db.habitView || "Week"}
              on={(habitView) => patch({ habitView })}
            />
          )}
          {db.open === "Plan" && (
            <Choices
              items={["Tasks", "Timeline"]}
              value={db.openTimeline ? "Timeline" : "Tasks"}
              on={(x) => patch({ openTimeline: x === "Timeline" })}
            />
          )}
          <T b>Week starts on</T>
          <Choices
            items={["Mon", "Sun", "Sat"]}
            value={["Sun", "Mon", , , , , "Sat"][db.start ?? 1]}
            on={(x) => patch({ start: { Mon: 1, Sun: 0, Sat: 6 }[x] })}
          />
          <View style={between}>
            <T b style={grow}>
              Roll overdue tasks into today
            </T>
            <Switch
              value={!!db.roll}
              onValueChange={(roll) => patch({ roll })}
            />
          </View>
        </>
      )}
      {section === "App lock" && (
        <>
          <CTA
            n="lock"
            title={has ? "Turn off app lock" : "Set up app lock"}
            on={() => toggle(!pin)}
          />
          {pin && (
            <>
              <T>
                {has
                  ? "Enter your current PIN to turn off the lock."
                  : "Choose a PIN. Keep it safe. There is no online recovery."}
              </T>
              <Pin
                done={(v) => {
                  set(v);
                  patch({});
                  toggle(false);
                }}
              />
            </>
          )}
        </>
      )}
      {section === "About" && (
        <>
          <CTA n="compass" title="Replay welcome tour" on={replay} />
        </>
      )}
    </>
  );
}

export { Preferences };

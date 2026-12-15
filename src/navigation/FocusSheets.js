import React from "react";
import { useTheme } from "../ui/theme";
import { Sheet } from "../ui/Sheet";
import { Input, CTA, Line } from "../ui/Controls";
import { T } from "../ui/Typography";
import { Alert } from "react-native";

function FocusSheets({
  sheet,
  close,
  minutesText,
  setMinutesText,
  reset,
  listTasks,
  db,
  patch,
}) {
  const { muted } = useTheme();
  return (
    <>
      {sheet?.kind === "minutes" && (
        <Sheet title="Session length" close={close}>
          <Input
            accessibilityLabel="Minutes"
            value={minutesText}
            keyboardType="number-pad"
            maxLength={3}
            onChangeText={setMinutesText}
          />
          <T c={muted}>
            Choose 1 to 120 minutes. This resets the current timer.
          </T>
          <CTA
            title="Set minutes"
            on={() => {
              let n = Number(minutesText);
              if (Number.isInteger(n) && n > 0 && n <= 120) {
                reset(n);
                close();
              } else Alert.alert("Enter 1 to 120 minutes");
            }}
          />
        </Sheet>
      )}
      {sheet?.kind === "select" && (
        <Sheet title="Focus on" close={close}>
          {[
            { id: "", name: "Open focus" },
            ...listTasks.filter((t) => !t.done),
          ].map((t) => (
            <Line
              key={t.id}
              selected={db.target === t.id}
              name={t.name}
              on={() => {
                patch({ target: t.id });
                close();
              }}
            />
          ))}
        </Sheet>
      )}
    </>
  );
}
export { FocusSheets };

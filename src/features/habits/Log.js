import React, { useState, useEffect } from "react";
import { habitValue, recordHabit } from "../../domain/logic";
import { date, fmt, clock } from "../../domain/model";
import { Alert, View } from "react-native";
import { Sheet } from "../../ui/Sheet";
import { T } from "../../ui/Typography";
import { Input, Line, CTA, Choices, Fold } from "../../ui/Controls";

function Log({ h, d, save, close }) {
  const [val, set] = useState(String(habitValue(h, d))),
    [note, write] = useState(h.journal?.[d] || ""),
    [now, tick] = useState(Date.now());
  useEffect(() => {
    if (!h.running) return;
    let id = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(id);
  }, [h.running]);
  const elapsed =
    h.running && d === date()
      ? Math.max(0, Math.floor((now - h.running) / 1000))
      : 0;
  const submit = (n, skip = false) => {
    if (!Number.isFinite(n) || (n < 0 && h.type !== "Quit"))
      return Alert.alert("Enter a positive number");
    save({
      ...recordHabit(h, d, n, note, skip),
      running: d === date() ? 0 : h.running,
    });
  };
  return (
    <Sheet title={h.name} close={close}>
      <T b>{fmt(d)}</T>
      <Input
        multiline
        maxLength={500}
        placeholder="Journal entry"
        value={note}
        onChangeText={write}
      />
      {h.type !== "Check" && !!h.type && note !== (h.journal?.[d] || "") && (
        <Line
          name="Save note only"
          on={() => save({ ...h, journal: { ...h.journal, [d]: note } })}
        />
      )}
      {h.type === "Quit" ? (
        <>
          <CTA title="Stayed on track" on={() => submit(1)} />
          <Line name="Log a slip" icon="rotate-ccw" on={() => submit(-1)} />
        </>
      ) : h.type === "Time" || h.type === "Measure" ? (
        <>
          <T>
            Daily goal · {h.goal} {h.unit}
          </T>
          <Input
            accessibilityLabel="Amount"
            keyboardType="decimal-pad"
            value={val}
            onChangeText={set}
          />
          {h.type === "Time" && d === date() && (
            <>
              <T b s={35}>
                {clock(Number(val || 0) + elapsed)}
              </T>
              <CTA
                title={h.running ? "Stop and log" : "Start stopwatch"}
                n="clock"
                on={() =>
                  h.running
                    ? submit(Number(val) + elapsed)
                    : save({
                        ...recordHabit(h, d, Number(val) || 0, note),
                        running: Date.now(),
                      })
                }
              />
            </>
          )}
          <Choices
            items={["+1", "+5", "+10", "Reset"]}
            on={(x) =>
              set(String(x === "Reset" ? 0 : (Number(val) || 0) + Number(x)))
            }
          />
          <CTA title="Save entry" on={() => submit(Number(val) + elapsed)} />
        </>
      ) : (
        <>
          <CTA title="Mark complete" on={() => submit(1)} />
          <Line
            name="Save note"
            icon="edit-3"
            on={() => save({ ...h, journal: { ...h.journal, [d]: note } })}
          />
        </>
      )}
      <Fold name="More options" icon="more-horizontal">
        <View>
          <Line
            name="Skip this day"
            icon="skip-forward"
            on={() => submit(0, true)}
          />
          <Line name="Clear entry" icon="rotate-ccw" on={() => submit(0)} />
        </View>
      </Fold>
    </Sheet>
  );
}

export { Log };

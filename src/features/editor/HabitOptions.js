import React from "react";
import { useTheme } from "../../ui/theme";
import { Fold, Choices, Input } from "../../ui/Controls";
import { T } from "../../ui/Typography";

function HabitOptions({ v, update }) {
  const { prefs } = useTheme();
  return (
    <>
      <Fold
        name="Frequency"
        icon="repeat"
        detail={
          v.multiple
            ? v.goal + " per day"
            : (v.weekly || 7) === 7
              ? "Daily"
              : v.weekly + " days / week"
        }
      >
        {(!v.type || v.type === "Check" || v.multiple) && (
          <>
            <Choices
              items={["Once a day", "Multiple per day", "Weekly goal"]}
              value={
                v.multiple
                  ? "Multiple per day"
                  : (v.weekly || 7) < 7
                    ? "Weekly goal"
                    : "Once a day"
              }
              on={(x) =>
                update({
                  multiple: x === "Multiple per day",
                  type: x === "Multiple per day" ? "Measure" : "Check",
                  goal: x === "Multiple per day" ? 2 : 1,
                  unit: x === "Multiple per day" ? "times" : "",
                  weekly: x === "Weekly goal" ? 3 : 7,
                })
              }
            />
          </>
        )}
        <T b>Days per week</T>
        <Choices
          items={[1, 2, 3, 4, 5, 6, 7]}
          value={v.weekly || 7}
          on={(weekly) => update({ weekly })}
        />
      </Fold>
      <Fold name="Category & purpose" icon="tag" detail={v.category || "None"}>
        <Choices
          items={Array.from(
            new Set([
              "Art",
              "Finances",
              "Fitness",
              "Health",
              "Nutrition",
              "Social",
              "Study",
              "Work",
              "Morning",
              "Day",
              "Evening",
              "Other",
              ...prefs.habits.map((x) => x.category).filter(Boolean),
            ]),
          )}
          value={v.category}
          on={(category) => update({ category })}
        />
        <Input
          value={v.category || ""}
          placeholder="Custom category"
          maxLength={32}
          onChangeText={(category) => update({ category })}
        />
        <Input
          placeholder="Why this habit matters"
          multiline
          value={v.description || ""}
          onChangeText={(description) => update({ description })}
        />
      </Fold>
    </>
  );
}

export { HabitOptions };

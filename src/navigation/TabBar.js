import React from "react";
import { useTheme, row, grow, center } from "../ui/theme";
import { View } from "react-native";
import { tabs } from "./tabs";
import { Icon } from "../ui/Controls";
import { B, Pulse } from "../ui/Motion";

import { I, T } from "../ui/Typography";

function TabBar({ tab, edit, navigate }) {
  const { line, white, soft, teal, muted } = useTheme();
  return (
    <>
      <View
        style={{
          ...row,
          gap: 2,
          paddingVertical: 8,
          paddingHorizontal: 8,
          borderTopWidth: 1,
          borderColor: line,
          backgroundColor: white,
        }}
      >
        {tabs.map((t, i) => (
          <React.Fragment key={t}>
            {i === 2 && (
              <Icon
                n="plus"
                bg={teal}
                size={50}
                c={white}
                label={tab === "Habits" ? "Add habit" : "Add task"}
                on={() => edit(tab === "Habits" ? "habit" : "task")}
              />
            )}
            <B
              style={{ ...grow, ...center, gap: 2, paddingVertical: 2 }}
              on={() => navigate(t)}
              selected={t === tab}
            >
              <Pulse
                active={t === tab}
                style={{
                  ...center,
                  width: 48,
                  height: 30,
                  borderRadius: 16,
                  backgroundColor: t === tab ? soft : "transparent",
                }}
              >
                <I
                  n={["sun", "calendar", "clock", "feather"][i]}
                  s={21}
                  c={tab === t ? teal : muted}
                />
              </Pulse>

              <T
                numberOfLines={1}
                adjustsFontSizeToFit
                b={t === tab}
                s={12}
                c={t === tab ? teal : muted}
              >
                {t}
              </T>
            </B>
          </React.Fragment>
        ))}
      </View>
    </>
  );
}
export { TabBar };

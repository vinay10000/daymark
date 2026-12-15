import React, { useState } from "react";
import { View } from "react-native";
import { Sheet } from "../../ui/Sheet";
import { B } from "../../ui/Motion";
import { T, I } from "../../ui/Typography";
import { CTA, Icon } from "../../ui/Controls";
import { Feedback } from "../../ui/Feedback";
import { useTheme, row, grow } from "../../ui/theme";
import { homeLayout, sectionNames } from "./layout";

export function HomeLayoutSheet({ layout, save, close }) {
  const [{ order, hidden }, set] = useState(() => homeLayout(layout));
  const { teal, muted, soft, paper, ink } = useTheme();
  function move(index, delta) {
    const next = [...order];
    const [id] = next.splice(index, 1);
    next.splice(index + delta, 0, id);
    set({ order: next, hidden });
  }
  return (
    <Sheet
      title="Customize Today"
      close={close}
      footer={
        <CTA
          title="Save layout"
          on={() => {
            save({ order, hidden });
            close();
          }}
        />
      }
    >
      <T c={muted} s={14}>
        Use the arrows to reorder sections. Tap a name to show or hide it. Keep
        at least one visible.
      </T>
      {order.map((id, index) => {
        const name = sectionNames[id],
          visible = !hidden.includes(id);
        const last = visible && hidden.length === order.length - 1;
        return (
          <Feedback
            key={id}
            position={index}
            value={visible}
            style={{
              ...row,
              backgroundColor: visible ? soft : paper,
              borderRadius: 18,
              padding: 8,
              gap: 4,
            }}
          >
            <B
              label={
                last
                  ? name + " is the last visible section"
                  : (visible ? "Hide " : "Show ") + name
              }
              selected={visible}
              on={() => {
                if (!last)
                  set({
                    order,
                    hidden: visible
                      ? [...hidden, id]
                      : hidden.filter((key) => key !== id),
                  });
              }}
              style={{ ...row, ...grow, minHeight: 46, paddingLeft: 6 }}
            >
              <I
                n={visible ? "eye" : "eye-off"}
                c={visible ? teal : muted}
                s={19}
              />
              <T style={grow} b c={visible ? ink : muted}>
                {name}
              </T>
            </B>
            {index > 0 ? (
              <Icon
                n="arrow-up"
                size={44}
                label={"Move " + name + " up"}
                on={() => move(index, -1)}
              />
            ) : (
              <View style={{ width: 44 }} />
            )}
            {index < order.length - 1 ? (
              <Icon
                n="arrow-down"
                size={44}
                label={"Move " + name + " down"}
                on={() => move(index, 1)}
              />
            ) : (
              <View style={{ width: 44 }} />
            )}
          </Feedback>
        );
      })}
      <B
        on={() => set(homeLayout())}
        style={{ paddingVertical: 14, alignItems: "center" }}
      >
        <T c={teal} b>
          Restore default layout
        </T>
      </B>
    </Sheet>
  );
}

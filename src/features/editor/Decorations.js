import React from "react";
import { useTheme, row, symbols, palette, center } from "../../ui/theme";
import { View } from "react-native";
import { B } from "../../ui/Motion";
import { Art } from "../../ui/Artwork";
import { Icon, Fold, Input, Chip } from "../../ui/Controls";
import { T } from "../../ui/Typography";
import { useState } from "react";

function Decorations({ v, habit, update }) {
  const { colors, teal, soft, paper, white, ink } = useTheme();
  const art = (
    <View style={{ ...row, flexWrap: "wrap" }}>
      {(habit ? symbols : colors).map((x, i) =>
        habit ? (
          <B
            key={i}
            label={x}
            selected={v.i === i}
            style={{
              padding: 6,
              borderRadius: 16,
              backgroundColor: v.i === i ? soft : paper,
              borderColor: v.i === i ? teal : paper,
              borderWidth: 2,
            }}
            on={() => update({ i, icon: "", emoji: "" })}
          >
            <Art i={i} />
          </B>
        ) : (
          <Icon
            key={x}
            n={habit ? x : "check"}
            bg={habit ? (v.i === i ? teal : paper) : x}
            c={habit ? (v.i === i ? white : ink) : v.c === i ? white : x}
            label={habit ? x : "Color " + (i + 1)}
            on={() => update(habit ? { i } : { c: i })}
          />
        ),
      )}
    </View>
  );
  return habit ? (
    <Fold
      name="Icon & color"
      icon="feather"
      detail={v.emoji || v.icon || "Artwork"}
    >
      {art}
      <T b>Habit color</T>
      <View style={{ ...row, flexWrap: "wrap" }}>
        {palette(false, {}).colors.map((color, i) => (
          <Icon
            key={i}
            size={35}
            label={"Habit color " + (i + 1)}
            bg={color}
            n="check"
            c={(v.color ?? v.i % 6) === i ? "#fff" : color}
            on={() => update({ color: i })}
          />
        ))}
      </View>

      <Input
        placeholder="Emoji (optional)"
        value={v.emoji || ""}
        onChangeText={(emoji) => update({ emoji, icon: "" })}
        maxLength={8}
      />
      <Symbols {...{ v, update }} />
    </Fold>
  ) : (
    art
  );
}
function Symbols({ v, update }) {
  const [more, set] = useState(false);
  return (
    <>
      <Chip name="Icons and emojis" on={() => set(!more)} />
      {more && (
        <>
          <View style={{ ...row, flexWrap: "wrap" }}>
            {"heart book activity coffee music sun moon feather edit award smile droplet target briefcase camera star flag clock watch shopping-bag globe home gift wind headphones zap compass map-pin monitor phone code pen-tool mic umbrella users"
              .split(" ")
              .map((icon) => (
                <Icon
                  key={icon}
                  n={icon}
                  label={icon}
                  on={() => update({ icon, emoji: "" })}
                />
              ))}
          </View>

          <EmojiGrid
            items={Array.from(
              "💪🏃🥗💧📚💡✅🎯🙂🌱⏰🏆🎨🏊🚴🎸💰🧘🍎🥕🧠🦷💊🧹🌞🌛🚶🔥🛏📖📝🎹🍵🐶🌳",
            )}
            value={v.emoji}
            on={(emoji) => update({ emoji, icon: "" })}
          />
        </>
      )}
    </>
  );
}
function EmojiGrid({ items, value, on }) {
  const { soft } = useTheme();
  return (
    <View style={{ ...row, flexWrap: "wrap", gap: 4 }}>
      {items.map((x) => (
        <B
          key={x}
          selected={x === value}
          on={() => on(x)}
          style={{
            ...center,
            width: 42,
            height: 42,
            borderRadius: 12,
            backgroundColor: x === value ? soft : "transparent",
          }}
        >
          <T s={21}>{x}</T>
        </B>
      ))}
    </View>
  );
}

export { Decorations };

import React, { useState } from "react";
import { View, PanResponder } from "react-native";
import { row, grow } from "./theme";
import { T, I } from "./Typography";
import { Icon } from "./Controls";
import { move } from "../domain/logic";

function Reorder({ items, save }) {
  const [drag, select] = useState(null);
  return items.map((x, i) => (
    <View key={x.id} style={{ ...row, minHeight: 56 }}>
      <T literal numberOfLines={1} style={grow}>
        {x.name}
      </T>
      <Icon
        n="arrow-up"
        label={"Move up " + x.name}
        on={() => save(move(items, x.id, -1))}
      />
      <Icon
        n="arrow-down"
        label={"Move down " + x.name}
        on={() => save(move(items, x.id, 1))}
      />
      <View
        {...PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onPanResponderMove: (_, g) => select({ id: x.id, dy: g.dy }),
          onPanResponderRelease: (_, g) => {
            save(move(items, x.id, Math.round(g.dy / 72)));
            select(null);
          },
          onPanResponderTerminate: () => select(null),
        }).panHandlers}
        style={{
          padding: 12,
          transform: [{ translateY: drag?.id === x.id ? drag.dy : 0 }],
        }}
      >
        <I n="menu" />
      </View>
    </View>
  ));
}

export { Reorder };

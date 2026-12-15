import React from "react";
import { View } from "react-native";
import { row, grow } from "../../ui/theme";
import { T } from "../../ui/Typography";
import { Chip, Icon } from "../../ui/Controls";
import { ask } from "../../services/feedback";

function Archive({ db, patch }) {
  return db.habits
    .filter((h) => h.archived)
    .map((h) => (
      <View key={h.id} style={row}>
        <T literal style={grow}>
          {h.name}
        </T>
        <Chip
          name="Restore"
          on={() =>
            patch({
              habits: db.habits.map((x) =>
                x.id === h.id ? { ...x, archived: false } : x,
              ),
            })
          }
        />
        <Icon
          label="Delete permanently"
          n="trash"
          on={() =>
            ask("Delete this habit and its history?", () =>
              patch({ habits: db.habits.filter((x) => x.id !== h.id) }),
            )
          }
        />
      </View>
    ));
}

export { Archive };

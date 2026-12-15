import React, { useState } from "react";
import { B } from "../../ui/Motion";
import { T } from "../../ui/Typography";
import { View } from "react-native";
import { row, grow } from "../../ui/theme";
import { Input, Icon } from "../../ui/Controls";

function QuickTask({ day, save, immediate = false, dismiss, drafts, scope }) {
  const [value, change] = useState(
    () => drafts?.get(scope) ?? (immediate ? "" : null),
  );
  const set = (next) => {
    if (next === null) drafts?.delete(scope);
    else drafts?.set(scope, next);
    change(next);
  };
  const add = () => {
    if (value?.trim()) save(value.trim());
    dismiss?.();
    set(null);
  };
  return value == null ? (
    <B on={() => set("")}>
      <T s={13}>+ Add task</T>
    </B>
  ) : (
    <View style={row}>
      <View style={grow}>
        <Input
          autoFocus
          accessibilityLabel={"Quick task " + day}
          value={value}
          maxLength={180}
          onChangeText={set}
          onSubmitEditing={add}
        />
      </View>
      <Icon n={value.trim() ? "check" : "x"} label="Save quick task" on={add} />
    </View>
  );
}

export { QuickTask };

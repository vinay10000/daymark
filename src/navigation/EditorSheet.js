import React from "react";
import { Editor } from "../features/editor/Editor";
import { Alert } from "react-native";

function EditorSheet({ sheet, patch, db, close, commit }) {
  return (
    <>
      {sheet?.item && (
        <Editor
          enableAlerts={() => patch({ alerts: true })}
          {...sheet}
          db={db}
          close={close}
          save={commit}
          remove={() =>
            sheet.kind === "project"
              ? Alert.alert(
                  "Project tasks",
                  "Keep the list tasks without a project, or delete them? Timeline-only entries and notes are always kept.",
                  [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Keep tasks",
                      onPress: () => commit(sheet.item, true),
                    },
                    {
                      text: "Delete tasks",
                      style: "destructive",
                      onPress: () => commit(sheet.item, true, true),
                    },
                  ],
                )
              : commit(sheet.item, true)
          }
        />
      )}
    </>
  );
}
export { EditorSheet };

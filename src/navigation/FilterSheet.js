import React from "react";
import { Sheet } from "../ui/Sheet";
import { View } from "react-native";
import { Line, SectionTitle } from "../ui/Controls";

function FilterSheet({ sheet, close, filter, choose, db, show }) {
  return (
    <>
      {sheet?.kind === "filters" && (
        <Sheet title="Task lists" close={close}>
          <View>
            {[
              "Upcoming",
              "Inbox",
              "Overdue",
              "Priority",
              "Dates",
              "Completed",
              "All",
            ].map((x, i) => (
              <Line
                key={x}
                name={x}
                icon={
                  [
                    "sunrise",
                    "inbox",
                    "alert-circle",
                    "flag",
                    "calendar",
                    "check-circle",
                    "layers",
                  ][i]
                }
                selected={filter === x}
                on={() => {
                  choose(x);
                  close();
                }}
              />
            ))}
          </View>
          {!!db.projects.length && (
            <>
              <SectionTitle>Projects</SectionTitle>
              <View>
                {db.projects.map((p) => (
                  <Line
                    key={p.id}
                    icon="folder"
                    name={p.name}
                    selected={filter === p.id}
                    on={() => {
                      choose(p.id);
                      close();
                    }}
                  />
                ))}
              </View>
            </>
          )}
          <Line
            name="Reorder tasks"
            icon="move"
            on={() => show({ kind: "tasksOrder" })}
          />
        </Sheet>
      )}
    </>
  );
}
export { FilterSheet };

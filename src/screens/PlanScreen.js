import React from "react";
import { useTheme, between } from "../ui/theme";
import { selectPlan } from "../features/tasks/selectTasks";
import { Landscape } from "../ui/Artwork";
import { I, T } from "../ui/Typography";
import { Choices, Input, Selector, Icon, Empty } from "../ui/Controls";
import { Timeline } from "../features/tasks/Timeline";
import { View } from "react-native";
import { Agenda, Grouped } from "../features/tasks/Agenda";
import { QuickTask } from "../features/tasks/QuickTask";
import { uid } from "../domain/model";

function PlanScreen({
  listTasks,
  db,
  filter,
  q,
  today,
  timeline,
  switchPlan,
  patch,
  day,
  setDay,
  edit,
  show,
  updateTask,
  search,
  taskRow,
  quickDrafts,
}) {
  const { muted, field } = useTheme();
  const { planned, project } = selectPlan({ listTasks, db, filter, q, today });
  return (
    <>
      <Landscape
        banner={1}
        style={{
          minHeight: 116,
          padding: 18,
          borderRadius: 20,
          gap: 7,
          justifyContent: "center",
        }}
      >
        <T display b s={24}>
          Your plan
        </T>
        <T s={14} style={{ width: "66%" }}>
          {
            db.tasks.filter(
              (t) => t.day === today && !t.done && t.slot !== "Note",
            ).length
          }{" "}
          tasks left today
        </T>
      </Landscape>
      <Choices
        items={["Tasks", "Timeline"]}
        value={timeline ? "Timeline" : "Tasks"}
        on={(x) => switchPlan(x === "Timeline")}
      />
      {timeline ? (
        <Timeline {...{ db, patch, day, setDay, edit, show, updateTask }} />
      ) : (
        <>
          <View style={{ justifyContent: "center" }}>
            <Input
              style={{ ...field, paddingLeft: 44 }}
              placeholder="Search all tasks and notes"
              accessibilityLabel="Find a task"
              value={q}
              onChangeText={search}
              clearButtonMode="while-editing"
            />
            <View
              pointerEvents="none"
              style={{ position: "absolute", left: 15 }}
            >
              <I n="search" s={18} c={muted} />
            </View>
          </View>
          <View>
            <View style={between}>
              {q.trim() ? (
                <T b s={20}>
                  Results · {planned.length}
                </T>
              ) : (
                <Selector
                  title={project?.name || filter}
                  label="Filter tasks"
                  count={
                    filter === "Dates"
                      ? listTasks.filter((t) => t.day).length
                      : planned.length
                  }
                  on={() => show({ kind: "filters" })}
                />
              )}
              {project && !q.trim() && (
                <Icon
                  n="edit-2"
                  label="Edit project"
                  on={() => edit("project", project)}
                />
              )}
            </View>

            {filter === "Dates" && !q.trim() ? (
              <Agenda
                patch={patch}
                {...{ db, edit, taskRow, updateTask, today }}
                tasks={listTasks}
              />
            ) : (filter === "All" || project) && !q.trim() ? (
              <>
                {project && !planned.length && (
                  <T s={14} c={muted} style={{ marginBottom: 10 }}>
                    No tasks yet. Add one here or use + for more details.
                  </T>
                )}
                <QuickTask
                  key={filter}
                  drafts={quickDrafts.current}
                  scope={filter}
                  day={today}
                  save={(name) =>
                    patch({
                      tasks: [
                        ...db.tasks,
                        {
                          id: uid(),
                          name,
                          day: today,
                          time: "",
                          notes: "",
                          p: project?.id || "",
                          done: false,
                          remind: db.defaultAlert || "At time",
                        },
                      ],
                    })
                  }
                />
                <Grouped
                  key={"group-" + filter}
                  tasks={planned}
                  {...{ db, taskRow, updateTask }}
                />
              </>
            ) : planned.length ? (
              planned.map(taskRow)
            ) : (
              <Empty
                art={q ? 9 : filter === "Completed" ? 11 : 8}
                title="Nothing here yet"
                detail={q ? "Try another search." : "Tap + to capture a task."}
              />
            )}
          </View>
        </>
      )}
    </>
  );
}
export { PlanScreen };

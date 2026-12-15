import React, { useState } from "react";
import { T } from "../../ui/Typography";
import { Choices, Chip, Input, Toggle } from "../../ui/Controls";
import { languages } from "../../i18n/translations";

function AppearanceOptions({ db, patch }) {
  const [query, search] = useState(null);
  return (
    <>
      <T b>Weight</T>
      <Choices
        items={["Regular", "Bold"]}
        value={db.weight || "Regular"}
        on={(weight) => patch({ weight })}
      />
      <T b>Accent</T>
      <Choices
        items={["Daymark", "Green", "Blue", "Purple"]}
        value={db.accent || "Daymark"}
        on={(accent) => patch({ accent })}
      />
      <Chip name="Language" on={() => search(query === null ? "" : null)} />
      {query !== null && (
        <>
          <Input
            placeholder="Search languages"
            value={query}
            onChangeText={search}
          />
          <Choices
            items={Object.keys(languages).filter((x) =>
              x.toLowerCase().includes(query.toLowerCase()),
            )}
            value={db.language || "English"}
            on={(language) => {
              patch({ language });
              search(null);
            }}
          />
        </>
      )}
      <Toggle
        title="Show time on task rows"
        value={db.showTimes !== false}
        on={(showTimes) => patch({ showTimes })}
      />
    </>
  );
}

export { AppearanceOptions };

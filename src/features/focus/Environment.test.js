import React from "react";
import { render, fireEvent, screen } from "@testing-library/react-native";
import { Reduced } from "../../ui/Motion";
import { Environment } from "./Environment";

test.each(["Clouds", "Rain", "Fireflies", "Snow", "Still"])(
  "renders %s in a measured focus view",
  async (effect) => {
    await render(
      <Reduced.Provider value={false}>
        <Environment scene={0} effect={effect} playing={true} />
      </Reduced.Provider>,
    );
    await fireEvent(screen.getByTestId("focus-environment"), "layout", {
      nativeEvent: { layout: { width: 320, height: 560 } },
    });
    if (effect === "Still")
      expect(screen.queryByTestId(/^weather-/)).toBeNull();
    else expect(screen.getByTestId("weather-" + effect)).toBeTruthy();
  },
);

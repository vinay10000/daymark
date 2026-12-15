import React from "react";
import { View, Image } from "react-native";
import { useTheme } from "./theme";

function Slice({ source, cols = 1, rows = 1, index = 0, style, bleed = 0 }) {
  const w = 100 + 2 * bleed;
  return (
    <View style={[style, { overflow: "hidden" }]} pointerEvents="none">
      <Image
        accessible={false}
        resizeMode="stretch"
        source={source}
        style={{
          position: "absolute",
          width: w * cols + "%",
          height: w * rows + "%",
          left: -((index % cols) * w + bleed) + "%",
          top: -(Math.floor(index / cols) * w + bleed) + "%",
        }}
      />
    </View>
  );
}
function Art({ i, size = 34 }) {
  return (
    <Slice
      source={require("../../assets/atlas.png")}
      cols={4}
      rows={4}
      index={i}
      style={{ width: size, height: size }}
    />
  );
}
const covers = [
  require("../../assets/morning.jpg"),
  require("../../assets/plan.jpg"),
  require("../../assets/garden.jpg"),
];
function Landscape({ children, style, banner = 0 }) {
  const { dark } = useTheme();
  return (
    <View style={style}>
      <Slice
        source={dark ? require("../../assets/dusk.jpg") : covers[banner]}
        rows={dark ? 3 : 1}
        index={dark ? banner : 0}
        bleed={1}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          borderRadius: style.borderRadius || 0,
        }}
      />
      {children}
    </View>
  );
}

export { Art, Slice, Landscape };

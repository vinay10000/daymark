import React from "react";
import { useTheme, between, row, grow } from "../../ui/theme";
import { useState } from "react";
import { Modal, ScrollView, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Icon, CTA } from "../../ui/Controls";
import { T } from "../../ui/Typography";
import { B } from "../../ui/Motion";
import { Slice } from "../../ui/Artwork";

function Tour({ replay, finish, patch }) {
  const { dark, paper, teal, muted, prefs } = useTheme(),
    [page, set] = useState(0);
  const [title, body] = [
    [
      "Welcome to Daymark",
      "Give your tasks, focus sessions and daily habits a place of their own.",
    ],
    [
      "Make room in your day",
      "Put a task in your inbox. When you find a free stretch on your timeline, tap to schedule it.",
    ],
    [
      "One task at a time",
      "Tap play beside a task to start a focus session. Your timer keeps going when you put the phone down.",
    ],
    [
      "Grow a little each day",
      "Count pages, time a walk or check off a daily ritual. A weekly goal leaves room for rest days.",
    ],
  ][page];
  return (
    <Modal
      visible
      onRequestClose={() => (page ? set(page - 1) : finish(false))}
    >
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: paper }}>
          <StatusBar style={dark ? "light" : "dark"} />
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              padding: 22,
              gap: 16,
              maxWidth: 530,
              width: "100%",
              alignSelf: "center",
            }}
          >
            <View style={between}>
              <View style={row}>
                {page > 0 && (
                  <Icon n="arrow-left" label="Back" on={() => set(page - 1)} />
                )}
                <T display b s={23}>
                  Daymark
                </T>
              </View>
              <View style={row}>
                <Icon
                  n={dark ? "sun" : "moon"}
                  label="Change appearance"
                  on={() => patch({ theme: dark ? "Light" : "Dark" })}
                />
                {page < 3 && (
                  <B on={() => finish(false)}>
                    <T b c={teal}>
                      Skip
                    </T>
                  </B>
                )}
              </View>
            </View>
            <Slice
              style={{ width: "100%", aspectRatio: 1, borderRadius: 22 }}
              bleed={1.3}
              source={
                dark
                  ? require("../../../assets/tourNight.jpg")
                  : require("../../../assets/tourDay.jpg")
              }
              rows={2}
              cols={2}
              index={page}
            />
            <View style={row}>
              {[0, 1, 2, 3].map((i) => (
                <B
                  key={i}
                  on={() => set(i)}
                  label={"Page " + (i + 1)}
                  style={{
                    height: 7,
                    width: page === i ? 31 : 9,
                    borderRadius: 6,
                    backgroundColor: page === i ? teal : muted + "45",
                  }}
                />
              ))}
            </View>
            <T display b s={32}>
              {title}
            </T>
            <T c={muted} s={17} style={{ lineHeight: 26 * (prefs.scale || 1) }}>
              {body}
            </T>
            <View style={grow} />
            <CTA
              title={
                page === 3
                  ? replay
                    ? "Return to planner"
                    : "Start fresh"
                  : "Continue"
              }
              n="arrow-right"
              on={() => (page === 3 ? finish(false) : set(page + 1))}
            />
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

export { Tour };

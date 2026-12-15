import * as SecureStore from "expo-secure-store";
import * as LocalAuth from "expo-local-authentication";
import React from "react";
import { useTheme, row, grow } from "../../ui/theme";
import { useEffect, useState } from "react";
import { Keyboard, View } from "react-native";
import { pinKey } from "../../services/storageKeys";
import { B } from "../../ui/Motion";
import { I, T } from "../../ui/Typography";
import { CTA } from "../../ui/Controls";

function Pin({ locked = false, done }) {
  const { surface, teal, ink } = useTheme();
  useEffect(() => {
    Keyboard.dismiss();
  }, []);
  const [pin, set] = useState(""),
    [confirm, setConfirm] = useState(""),
    [msg, say] = useState(""),
    [tries, count] = useState(0),
    [wait, delay] = useState(0);
  const verify = async () => {
    if (Date.now() < wait) return say("Please wait 30 seconds.");
    try {
      const existing = await SecureStore.getItemAsync(pinKey);
      if (!/^\d{4}$/.test(pin)) return say("Enter four digits.");
      if (existing && pin !== existing) {
        set("");
        count(tries + 1);
        if (tries >= 4) {
          delay(Date.now() + 30000);
          count(0);
        }
        return say("Incorrect PIN");
      }
      if (!locked) {
        if (existing) await SecureStore.deleteItemAsync(pinKey);
        else if (!confirm) {
          setConfirm(pin);
          set("");
          return say("Confirm your new PIN");
        } else if (confirm !== pin) {
          set("");
          setConfirm("");
          return say("PINs did not match. Try again.");
        } else await SecureStore.setItemAsync(pinKey, pin);
      }
      set("");
      done(!existing);
    } catch {
      say("Could not access secure storage.");
    }
  };
  return (
    <View style={{ gap: 13 }}>
      <View
        accessible
        accessibilityLabel={pin.length + " of 4 PIN digits entered"}
        style={{
          ...row,
          justifyContent: "center",
          gap: 18,
          paddingVertical: 8,
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              borderWidth: 2,
              borderColor: teal,
              backgroundColor: i < pin.length ? teal : "transparent",
            }}
          />
        ))}
      </View>
      <View style={{ gap: 7 }}>
        {["123", "456", "789", " 0x"].map((keys) => (
          <View key={keys} style={{ ...row, gap: 10 }}>
            {keys.split("").map((k) =>
              k === " " ? (
                <View key={k} style={grow} />
              ) : (
                <B
                  key={k}
                  label={k === "x" ? "Delete PIN digit" : k}
                  on={() =>
                    set((p) =>
                      k === "x" ? p.slice(0, -1) : (p + k).slice(0, 4),
                    )
                  }
                  style={{
                    ...grow,
                    minHeight: 54,
                    borderRadius: 18,
                    backgroundColor: surface,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {k === "x" ? (
                    <I n="delete" c={ink} />
                  ) : (
                    <T b s={21}>
                      {k}
                    </T>
                  )}
                </B>
              ),
            )}
          </View>
        ))}
      </View>
      {!!msg && <T>{msg}</T>}
      <CTA title={locked ? "Unlock" : "Confirm PIN"} n="lock" on={verify} />
      {locked && (
        <CTA
          n="user"
          title="Use biometrics"
          on={async () => {
            try {
              if (
                (
                  await LocalAuth.authenticateAsync({
                    promptMessage: "Unlock Daymark",
                    disableDeviceFallback: true,
                  })
                ).success
              )
                done();
              else say("Enter your PIN.");
            } catch {
              say("Biometrics unavailable");
            }
          }}
        />
      )}
    </View>
  );
}

export { Pin };

import * as SecureStore from "expo-secure-store";
import { useEffect } from "react";
import { pinKey } from "../../services/storageKeys";
import { AppState } from "react-native";

function useAppLock({ lock }) {
  useEffect(() => {
    let active = true;
    const check = () =>
      SecureStore.getItemAsync(pinKey)
        .then((x) => {
          if (active) lock(!!x);
        })
        .catch(() => lock(true));
    check();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "background") {
        check();
      }
    });
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
}
export { useAppLock };

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState, useEffect } from "react";
import { storageKey } from "../services/storageKeys";
import { parse, seed } from "../domain/model";

function useInitialData() {
  const [data, set] = useState(null),
    [problem, fail] = useState(false);
  function load() {
    fail(false);
    AsyncStorage.getItem(storageKey)
      .then((raw) => set(raw ? parse(raw) : { ...seed(), first: true }))
      .catch(() => fail(true));
  }
  useEffect(load, []);
  useEffect(() => {
    AsyncStorage.removeItem("daymark-install").catch(() => {});
  }, []);
  return { data, problem, load };
}
export { useInitialData };

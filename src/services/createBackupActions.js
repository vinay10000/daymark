import * as Sharing from "expo-sharing";
import * as Documents from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { Alert } from "react-native";
import { parse, uid } from "../domain/model";
import { ask } from "./feedback";

function createBackupActions({
  today,
  db,
  setUndo,
  quickDrafts,
  setDB,
  close,
  choose,
  navigate,
}) {
  const exportDB = async () => {
    try {
      const f = new File(Paths.cache, "Daymark-" + today + ".json");
      f.create({ overwrite: true });
      f.write(JSON.stringify({ ...db, widgetSeq: undefined }));
      await Sharing.shareAsync(f.uri, {
        mimeType: "application/json",
        UTI: "public.json",
      });
    } catch {
      Alert.alert("Could not share backup");
    }
  };
  const restore = async () => {
    try {
      const res = await Documents.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });
      if (res.canceled) return;
      const data = parse(await new File(res.assets[0].uri).text());
      ask(
        "Replace all planner data with this backup?",
        () => {
          setUndo(null);
          quickDrafts.current.clear();
          setDB({
            ...data,
            widgetSeq: db.widgetSeq,
            rev: uid(),
            first: false,
            alerts: false,
          });
          close();
          choose("Upcoming");
          navigate("Today");
        },
        "Restore",
      );
    } catch {
      Alert.alert("Select a valid Daymark JSON backup");
    }
  };
  return { exportDB, restore };
}
export { createBackupActions };

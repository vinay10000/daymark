import { Platform, PermissionsAndroid } from "react-native";
import * as Calendar from "expo-calendar";
import { widget } from "./widget";
import { shift } from "../domain/model";

export async function readCalendarDay(day) {
  const start = new Date(day + "T00:00");
  const end = new Date(shift(day, 1) + "T00:00");
  if (Platform.OS === "android") {
    // Expo Calendar's combined permission prompt also requests write access.
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_CALENDAR,
    );
    if (result !== PermissionsAndroid.RESULTS.GRANTED) return null;
    if (!widget?.calendarEvents)
      throw new Error("Native calendar reader unavailable");
    return JSON.parse(
      await widget.calendarEvents(start.getTime(), end.getTime()),
    );
  }
  if (!(await Calendar.requestCalendarPermissions()).granted) return null;
  const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
  return Calendar.listEvents(calendars, start, end);
}

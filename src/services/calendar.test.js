import { PermissionsAndroid, Platform } from "react-native";
import { readCalendarDay } from "./calendar";
import { widget } from "./widget";

jest.mock("./widget", () => ({ widget: { calendarEvents: jest.fn() } }));
jest.mock("expo-calendar", () => ({}));

const os = Platform.OS;
afterEach(() => {
  Platform.OS = os;
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

test("Android requests only read access and queries local midnight to midnight", async () => {
  Platform.OS = "android";
  const request = jest
    .spyOn(PermissionsAndroid, "request")
    .mockResolvedValue("granted");
  widget.calendarEvents.mockResolvedValue('[{"title":"Book club"}]');
  expect(await readCalendarDay("2026-12-31")).toEqual([{ title: "Book club" }]);
  expect(request).toHaveBeenCalledTimes(1);
  expect(request).toHaveBeenCalledWith("android.permission.READ_CALENDAR");
  expect(widget.calendarEvents).toHaveBeenCalledWith(
    new Date(2026, 11, 31).getTime(),
    new Date(2027, 0, 1).getTime(),
  );
});
test("denial never queries calendar data", async () => {
  Platform.OS = "android";
  jest.spyOn(PermissionsAndroid, "request").mockResolvedValue("denied");
  expect(await readCalendarDay("2026-10-03")).toBeNull();
  expect(widget.calendarEvents).not.toHaveBeenCalled();
});

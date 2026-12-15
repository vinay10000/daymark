import { homeLayout } from "./layout";

test("old and malformed layouts always recover visible, unique sections", () => {
  expect(homeLayout()).toEqual({
    order: ["week", "next", "tasks", "habits"],
    hidden: [],
  });
  expect(
    homeLayout({
      order: ["habits", "habits", "obsolete"],
      hidden: ["week", "next", "tasks", "habits"],
    }),
  ).toEqual({ order: ["habits", "week", "next", "tasks"], hidden: [] });
});

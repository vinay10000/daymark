const { uid, shift } = require("./src/domain/model");
function seed(t) {
  return {
    projects: ["Work", "Personal", "Health"].map((name, c) => ({
      id: "p" + c,
      name,
      c,
    })),
    tasks: [
      "Sketch the launch screen",
      "Review project notes",
      "Pick up groceries",
      "Evening walk",
      "Plan the day",
      "Book a haircut",
      "Write weekly recap",
    ].map((name, i) => ({
      name,
      id: uid(),
      p: "p" + [0, 0, 1, 2, 1, 1, 0][i],
      day: i === 5 ? "" : i === 6 ? shift(t, 1) : t,
      time: ["09:30", "11:00", "15:00", "18:00", "08:00", "", ""][i],
      notes: "",
      star: i === 0,
      done: i === 4,
      sample: true,
    })),
    habits: ["Drink water", "Read 10 pages", "Walk outside"].map((name, i) => ({
      name,
      id: uid(),
      i,
      log: i === 0 ? [t] : [],
      sample: true,
    })),
    end: 0,
    left: 1500,
    minutes: 25,
    sessions: [],
    target: "",
  };
}
module.exports = { seed };

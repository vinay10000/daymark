const isListTask = (t) => !t.slot || t.slot === "Task in list";
const priority = (t) => t.priority || (t.star ? "High" : "None");
const rank = (t) => ["None", "Low", "Medium", "High"].indexOf(priority(t));

export { priority, rank, isListTask };

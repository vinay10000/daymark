import { createAudioPlayer } from "expo-audio";

const toneNames = ["Classic", "Chime", "Marimba", "Rise", "Digital", "Bell"];
const cues = [
  require("../../assets/cue0.wav"),
  require("../../assets/cue1.wav"),
  require("../../assets/cue2.wav"),
  require("../../assets/cue3.wav"),
  require("../../assets/cue4.wav"),
];
function playCue(db, all, preview = false) {
  try {
    const key = all ? "fanfare" : "tick";
    if (db[key] === false && !preview) return;
    const player = createAudioPlayer(
      db[key + "File"] || cues[(all ? 3 : 0) + (db[key + "Index"] || 0)],
    );
    player.volume = db.volume ?? 0.5;
    player.play();
    const timeout = setTimeout(() => player.remove(), 5000);
    timeout?.unref?.();
  } catch {}
}

export { playCue, toneNames };

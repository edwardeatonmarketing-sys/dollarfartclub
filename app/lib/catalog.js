// Everything you sell lives in this one file.
// Prices are in the smallest unit of the currency (pence for GBP, cents for USD).

export const CURRENCY = "gbp";
export const SYMBOL = "£";

export const PRODUCTS = {
  fart: { price: 100, name: "1× fart in a box", label: "Single fart" },
  symphony: { price: 1000, name: "1× Fart Symphony in a box", label: "Fart Symphony" },
};

// Single farts. "file" is the real recording in /public/sounds. If it ever fails to load,
// the generated version ("synth") plays instead.
export const FARTS = [
  { id: "classic", file: "/sounds/classic.mp3", name: "The Classic", blurb: "Honest. Reliable. Brown.", word: "PFFFRT!",
    synth: { f0: 88, dur: 1.0, jitter: 0.12, wet: 0.12, res: 420, end: 0.8, sputter: 0.03 } },
  { id: "squeaker", file: "/sounds/squeaker.mp3", name: "The Squeaker", blurb: "High, tight, guilty.", word: "PWEEEP!",
    synth: { f0: 240, dur: 0.6, jitter: 0.07, wet: 0, res: 900, end: 1.3, sputter: 0 } },
  { id: "thunder", file: "/sounds/thunder.mp3", name: "The Thunder", blurb: "Rattles windows.", word: "BRRRAAAP!",
    synth: { f0: 66, dur: 2.3, jitter: 0.2, wet: 0.18, res: 380, end: 0.7, sputter: 0.05 } },
  { id: "wet", file: "/sounds/wet.mp3", name: "The Wet One", blurb: "Regret, audibly.", word: "SPLRRRT!",
    synth: { f0: 80, dur: 1.2, jitter: 0.28, wet: 1, res: 480, end: 0.85, sputter: 0.14 } },
  { id: "machinegun", file: "/sounds/machinegun.mp3", name: "The Machine Gun", blurb: "Rapid fire. No survivors.", word: "PRT-PRT-PRT!",
    synth: { f0: 74, dur: 1.6, jitter: 0.15, wet: 0.1, res: 400, end: 0.9, sputter: 0.45 } },
];

// Which recordings the symphony plays, and their rough pitch (Hz) so the tunes come out in tune.
export const SYMPHONY = { lead: "classic", leadHz: 178, bass: "thunder", bassHz: 96 };

// Symphonies: out-of-copyright tunes only. Notes are [name, beats]. "bass" is one root per bar.
export const TUNES = [
  { id: "jingle", name: "Jingle Bells", blurb: "Seasonal. Festive. Fragrant.", bpm: 200,
    notes: [["E4",1],["E4",1],["E4",2],["E4",1],["E4",1],["E4",2],["E4",1],["G4",1],["C4",1.5],["D4",.5],["E4",4],
            ["F4",1],["F4",1],["F4",1.5],["F4",.5],["F4",1],["E4",1],["E4",1],["E4",.5],["E4",.5],["E4",1],["D4",1],["D4",1],["E4",1],["D4",2],["G4",2],
            ["E4",1],["E4",1],["E4",2],["E4",1],["E4",1],["E4",2],["E4",1],["G4",1],["C4",1.5],["D4",.5],["E4",4],
            ["F4",1],["F4",1],["F4",1],["F4",1],["F4",1],["E4",1],["E4",1],["E4",.5],["E4",.5],["G4",1],["G4",1],["F4",1],["D4",1],["C4",4]],
    bass: ["C2","C2","C2","C2","F2","C2","G2","G2","C2","C2","C2","C2","F2","C2","G2","C2"] },
  { id: "ode", name: "Ode to Joy", blurb: "Beethoven, but worse.", bpm: 150,
    notes: [["E4",1],["E4",1],["F4",1],["G4",1],["G4",1],["F4",1],["E4",1],["D4",1],["C4",1],["C4",1],["D4",1],["E4",1],["E4",1.5],["D4",.5],["D4",2],
            ["E4",1],["E4",1],["F4",1],["G4",1],["G4",1],["F4",1],["E4",1],["D4",1],["C4",1],["C4",1],["D4",1],["E4",1],["D4",1.5],["C4",.5],["C4",2]],
    bass: ["C2","G2","C2","G2","C2","G2","C2","C2"] },
  { id: "bride", name: "Here Comes the Bride", blurb: "For weddings you weren't invited to.", bpm: 90,
    notes: [["G3",1],["C4",.75],["C4",.25],["C4",2],["G3",1],["D4",.75],["B3",.25],["C4",2],
            ["G3",1],["C4",.75],["F4",.25],["F4",1.5],["E4",.5],["D4",.75],["C4",.25],["B3",.75],["C4",.25],["D4",2]],
    bass: ["C2","G2","F2","G2"] },
];

export const findFart = (id) => FARTS.find((f) => f.id === id);
export const findTune = (id) => TUNES.find((t) => t.id === id);
export const money = (p) => SYMBOL + (p / 100).toFixed(p % 100 ? 2 : 0);

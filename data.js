// ===== EDIT THIS FILE TO UPDATE YOUR APP =====
const DK = {
  whatsapp: "919600744408",
  youtube: "https://www.youtube.com/@dklectures7",

  // "Meet DK" section on the Home screen. Edit the text freely.
  about: {
    name: "Dineshkumar",
    role: "Physics teacher, DK Lectures",
    text: "I teach physics on the DK Lectures YouTube channel for NEET and JEE students. My aim is simple: make the concept clear first, then practise until it feels easy."
  },

  // Lectures: add the YouTube video ID (the part after v=) for each one.
  lectures: [
    // { title: "Laws of Motion – Full Chapter", exam: "JEE", subject: "Physics", id: "VIDEO_ID" },
  ],

  // Notes: put PDFs in the repo (same folder) or paste Google Drive links.
  notes: [
    // { title: "Mole Concept Notes", exam: "NEET", subject: "Chemistry", url: "mole-concept.pdf" },
  ],

  // Practice questions (sample ones – replace with your own). answer = index of correct option, starting at 0.
  tests: {
    Physics: [
      { q: "SI unit of force is", o: ["Joule", "Newton", "Watt", "Pascal"], a: 1 },
      { q: "Approximate value of g on Earth's surface is", o: ["9.8 m/s²", "98 m/s²", "0.98 m/s²", "6.67 m/s²"], a: 0 },
      { q: "Speed of light in vacuum is approximately", o: ["3×10⁶ m/s", "3×10⁸ m/s", "3×10¹⁰ m/s", "3×10⁴ m/s"], a: 1 }
    ],
    Chemistry: [
      { q: "Atomic number of carbon is", o: ["4", "6", "8", "12"], a: 1 },
      { q: "pH of pure water at 25°C is", o: ["0", "5", "7", "14"], a: 2 },
      { q: "Avogadro's number is approximately", o: ["6.022×10²³", "6.022×10²⁰", "3.14×10²³", "9.1×10⁻³¹"], a: 0 }
    ],
    Maths: [
      { q: "d/dx (sin x) equals", o: ["−cos x", "cos x", "−sin x", "tan x"], a: 1 },
      { q: "Value of sin 30° is", o: ["1", "√3/2", "1/2", "0"], a: 2 },
      { q: "∫ 2x dx equals", o: ["x + C", "2 + C", "x² + C", "2x² + C"], a: 2 }
    ],
    Biology: [
      { q: "The powerhouse of the cell is", o: ["Nucleus", "Ribosome", "Golgi body", "Mitochondria"], a: 3 },
      { q: "Basic unit of heredity is", o: ["Gene", "Cell", "Tissue", "Organ"], a: 0 },
      { q: "Photosynthesis takes place in", o: ["Mitochondria", "Chloroplast", "Vacuole", "Lysosome"], a: 1 }
    ]
  }
};

// DK Lectures: authentic question archive. Published PYQs are loaded from Supabase.
const DK_PRACTICE = {
  "groups": [
    {
      "id": "c0",
      "name": "Units and Kinematics (XI)",
      "grade": 11
    },
    {
      "id": "c1",
      "name": "Gravitation and Matter (XI)",
      "grade": 11
    },
    {
      "id": "c2",
      "name": "Thermal Physics (XI)",
      "grade": 11
    },
    {
      "id": "c3",
      "name": "Oscillations and Waves (XI)",
      "grade": 11
    },
    {
      "id": "c4",
      "name": "Electrostatics and Current (XII)",
      "grade": 12
    },
    {
      "id": "c5",
      "name": "Magnetism, EMI and AC (XII)",
      "grade": 12
    },
    {
      "id": "c6",
      "name": "Optics (XII)",
      "grade": 12
    },
    {
      "id": "c7",
      "name": "Modern Physics (XII)",
      "grade": 12
    },
    {
      "id": "c8",
      "name": "Laws of Motion (XI)",
      "grade": 11
    },
    {
      "id": "c9",
      "name": "Work, Energy and Power (XI)",
      "grade": 11
    },
    {
      "id": "c10",
      "name": "Rotational Motion (XI)",
      "grade": 11
    }
  ],
  "chapters": [
    {
      "id": "n11-01",
      "name": "Units and Measurements",
      "grade": 11,
      "number": 1,
      "legacy": "c0",
      "aliases": [
        "Units and Measurement",
        "Units",
        "Units and Dimensions",
        "Units, Dimensions and Measurements"
      ]
    },
    {
      "id": "n11-02",
      "name": "Motion in a Straight Line",
      "grade": 11,
      "number": 2,
      "legacy": "c0",
      "aliases": [
        "Motion in Straight Line",
        "Motion in One Dimension",
        "1D Kinematics",
        "Rectilinear Motion"
      ]
    },
    {
      "id": "n11-03",
      "name": "Motion in a Plane",
      "grade": 11,
      "number": 3,
      "legacy": "c0",
      "aliases": [
        "Motion in Plane",
        "Motion in Two Dimensions",
        "2D Kinematics",
        "Projectile Motion",
        "Vectors"
      ]
    },
    {
      "id": "n11-04",
      "name": "Laws of Motion",
      "grade": 11,
      "number": 4,
      "legacy": "c8",
      "aliases": [
        "Newton’s Laws of Motion",
        "Newton's Laws of Motion",
        "Newton Laws of Motion",
        "LOM"
      ]
    },
    {
      "id": "n11-05",
      "name": "Work, Energy and Power",
      "grade": 11,
      "number": 5,
      "legacy": "c9",
      "aliases": [
        "Work Energy and Power",
        "Work Power and Energy",
        "WEP"
      ]
    },
    {
      "id": "n11-06",
      "name": "System of Particles and Rotational Motion",
      "grade": 11,
      "number": 6,
      "legacy": "c10",
      "aliases": [
        "System of Particles and Rotational Motion",
        "Rotational Motion",
        "Centre of Mass",
        "Center of Mass",
        "System of Particles",
        "Rotation",
        "Circular and Rotational Motion"
      ]
    },
    {
      "id": "n11-07",
      "name": "Gravitation",
      "grade": 11,
      "number": 7,
      "legacy": "c1",
      "aliases": []
    },
    {
      "id": "n11-08",
      "name": "Mechanical Properties of Solids",
      "grade": 11,
      "number": 8,
      "legacy": "c1",
      "aliases": [
        "Elasticity",
        "Properties of Solids"
      ]
    },
    {
      "id": "n11-09",
      "name": "Mechanical Properties of Fluids",
      "grade": 11,
      "number": 9,
      "legacy": "c1",
      "aliases": [
        "Fluid Mechanics",
        "Fluids",
        "Properties of Fluids"
      ]
    },
    {
      "id": "n11-10",
      "name": "Thermal Properties of Matter",
      "grade": 11,
      "number": 10,
      "legacy": "c2",
      "aliases": [
        "Thermal Properties",
        "Calorimetry",
        "Heat Transfer"
      ]
    },
    {
      "id": "n11-11",
      "name": "Thermodynamics",
      "grade": 11,
      "number": 11,
      "legacy": "c2",
      "aliases": []
    },
    {
      "id": "n11-12",
      "name": "Kinetic Theory",
      "grade": 11,
      "number": 12,
      "legacy": "c2",
      "aliases": [
        "Kinetic Theory of Gases",
        "KTG"
      ]
    },
    {
      "id": "n11-13",
      "name": "Oscillations",
      "grade": 11,
      "number": 13,
      "legacy": "c3",
      "aliases": [
        "Simple Harmonic Motion",
        "SHM"
      ]
    },
    {
      "id": "n11-14",
      "name": "Waves",
      "grade": 11,
      "number": 14,
      "legacy": "c3",
      "aliases": [
        "Wave Motion",
        "Sound Waves"
      ]
    },
    {
      "id": "n12-01",
      "name": "Electric Charges and Fields",
      "grade": 12,
      "number": 1,
      "legacy": "c4",
      "aliases": [
        "Electric Charge and Fields",
        "Electric Charge and Field",
        "Electrostatics: Electric Charges and Fields"
      ]
    },
    {
      "id": "n12-02",
      "name": "Electrostatic Potential and Capacitance",
      "grade": 12,
      "number": 2,
      "legacy": "c4",
      "aliases": [
        "Electrostatic Potential",
        "Capacitance",
        "Capacitors"
      ]
    },
    {
      "id": "n12-03",
      "name": "Current Electricity",
      "grade": 12,
      "number": 3,
      "legacy": "c4",
      "aliases": []
    },
    {
      "id": "n12-04",
      "name": "Moving Charges and Magnetism",
      "grade": 12,
      "number": 4,
      "legacy": "c5",
      "aliases": [
        "Magnetic Effects of Current",
        "Magnetic Effect of Current",
        "Moving Charge and Magnetism"
      ]
    },
    {
      "id": "n12-05",
      "name": "Magnetism and Matter",
      "grade": 12,
      "number": 5,
      "legacy": "c5",
      "aliases": [
        "Magnetic Properties of Matter"
      ]
    },
    {
      "id": "n12-06",
      "name": "Electromagnetic Induction",
      "grade": 12,
      "number": 6,
      "legacy": "c5",
      "aliases": [
        "EMI"
      ]
    },
    {
      "id": "n12-07",
      "name": "Alternating Current",
      "grade": 12,
      "number": 7,
      "legacy": "c5",
      "aliases": [
        "Alternating Currents",
        "AC"
      ]
    },
    {
      "id": "n12-08",
      "name": "Electromagnetic Waves",
      "grade": 12,
      "number": 8,
      "legacy": "c5",
      "aliases": [
        "EM Waves",
        "EMW"
      ]
    },
    {
      "id": "n12-09",
      "name": "Ray Optics and Optical Instruments",
      "grade": 12,
      "number": 9,
      "legacy": "c6",
      "aliases": [
        "Ray Optics",
        "Geometrical Optics"
      ]
    },
    {
      "id": "n12-10",
      "name": "Wave Optics",
      "grade": 12,
      "number": 10,
      "legacy": "c6",
      "aliases": []
    },
    {
      "id": "n12-11",
      "name": "Dual Nature of Radiation and Matter",
      "grade": 12,
      "number": 11,
      "legacy": "c7",
      "aliases": [
        "Dual Nature",
        "Photoelectric Effect"
      ]
    },
    {
      "id": "n12-12",
      "name": "Atoms",
      "grade": 12,
      "number": 12,
      "legacy": "c7",
      "aliases": [
        "Atomic Physics",
        "Atom"
      ]
    },
    {
      "id": "n12-13",
      "name": "Nuclei",
      "grade": 12,
      "number": 13,
      "legacy": "c7",
      "aliases": [
        "Nuclear Physics",
        "Nucleus"
      ]
    },
    {
      "id": "n12-14",
      "name": "Semiconductor Electronics",
      "grade": 12,
      "number": 14,
      "legacy": "c7",
      "aliases": [
        "Semiconductor Electronics: Materials, Devices and Simple Circuits",
        "Semiconductors",
        "Electronic Devices",
        "Semiconductor"
      ]
    }
  ],
  "bank": [],
  "papers": [
    {
      "title": "JEE Main 2026 papers",
      "exam": "JEE Main",
      "detail": "Official NTA pages list question papers by session and shift.",
      "url": "https://jeemain.nta.nic.in/2026/"
    },
    {
      "title": "JEE Advanced past question papers",
      "exam": "JEE Advanced",
      "detail": "Official year-wise Paper 1 and Paper 2 archive.",
      "url": "https://jeeadv.ac.in/archive.html"
    },
    {
      "title": "NEET UG archive",
      "exam": "NEET",
      "detail": "Official NTA archive for examination notices, keys and available resources.",
      "url": "https://neet.nta.nic.in/archive/"
    }
  ],
  "guides": []
};

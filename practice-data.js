// DK Lectures question bank: question IDs must remain stable for progress history.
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
  "bank": [
    {
      "id": "old-0-0",
      "chapter": "c0",
      "type": "mcq",
      "q": "The dimensional formula of Planck's constant h is",
      "options": [
        "[ML²T⁻¹]",
        "[ML²T⁻²]",
        "[MLT⁻¹]",
        "[ML⁻¹T⁻²]"
      ],
      "answer": 0,
      "solution": "E = hf, so h = E/f. [E] = ML²T⁻² and [f] = T⁻¹. Dividing gives [h] = ML²T⁻¹.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-0-1",
      "chapter": "c0",
      "type": "mcq",
      "q": "A quantity P = a³b² / (c√d). The percentage errors in a, b, c and d are 1%, 2%, 3% and 4%. The maximum percentage error in P is",
      "options": [
        "10%",
        "12%",
        "14%",
        "6%"
      ],
      "answer": 1,
      "solution": "For a product of powers, maximum fractional errors add with absolute exponents. ΔP/P (%) = 3(1)+2(2)+1(3)+½(4) = 12%.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-0-2",
      "chapter": "c0",
      "type": "mcq",
      "q": "A ball is thrown vertically upward at 20 m/s (g = 10 m/s²). The distance covered in the first 3 s is",
      "options": [
        "25 m",
        "30 m",
        "20 m",
        "15 m"
      ],
      "answer": 0,
      "solution": "Time to highest point = u/g = 2 s. Rise = u²/(2g) = 20 m. In the next second the ball descends ½g(1)² = 5 m. Total distance = 25 m.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-0-3",
      "chapter": "c0",
      "type": "mcq",
      "q": "Two projectiles have the same speed, thrown at 30° and 45° to the horizontal. The ratio of their ranges R₃₀ : R₄₅ is",
      "options": [
        "1 : √2",
        "2 : √3",
        "√3 : 2",
        "1 : 2"
      ],
      "answer": 2,
      "solution": "For equal speeds and equal launch/landing heights, R = u² sin(2θ)/g. R₃₀/R₄₅ = sin60°/sin90° = √3/2.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-0-4",
      "chapter": "c0",
      "type": "mcq",
      "q": "A boat has speed 5 m/s in still water. A river 100 m wide flows at 3 m/s. If the boat heads perpendicular to the bank, the time to cross and the drift are",
      "options": [
        "25 s and 0 m",
        "25 s and 60 m",
        "20 s and 60 m",
        "20 s and 100 m"
      ],
      "answer": 2,
      "solution": "Velocity across the river = 5 m/s, independent of current. Time = 100/5 = 20 s. Drift = 3×20 = 60 m.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-0-5",
      "chapter": "c0",
      "type": "mcq",
      "q": "The velocity of a particle is v = 3t² (m/s). Its displacement between t = 1 s and t = 3 s is",
      "options": [
        "18 m",
        "24 m",
        "27 m",
        "26 m"
      ],
      "answer": 3,
      "solution": "Displacement is the integral of velocity: ∫₁³ 3t² dt = [t³]₁³ = 27 − 1 = 26 m.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-0-6",
      "chapter": "c0",
      "type": "mcq",
      "q": "A particle moves in a circle of radius 0.5 m, completing 2 revolutions every second. Its centripetal acceleration is",
      "options": [
        "4π² m/s²",
        "8π² m/s²",
        "16π² m/s²",
        "4π m/s²"
      ],
      "answer": 1,
      "solution": "Angular speed ω = 2πf = 4π rad/s. Centripetal acceleration = ω²r = (4π)²(0.5) = 8π² m/s².",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-0-7",
      "chapter": "c0",
      "type": "mcq",
      "q": "Assertion (A): A body can have zero average velocity but non-zero average speed over an interval.\nReason (R): Average speed is total distance divided by time, while average velocity is displacement divided by time.",
      "options": [
        "Both A and R are true, but R is not the correct explanation of A",
        "A is false but R is true",
        "A is true but R is false",
        "Both A and R are true, and R is the correct explanation of A"
      ],
      "answer": 3,
      "solution": "An out-and-back journey has zero displacement but nonzero distance. Average velocity is displacement/time, whereas average speed is distance/time. Thus both statements are true and R explains A.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-1-0",
      "chapter": "c1",
      "type": "mcq",
      "q": "At what height above Earth's surface (radius R) is the acceleration due to gravity one-fourth of its surface value?",
      "options": [
        "R/2",
        "2R",
        "R/4",
        "R"
      ],
      "answer": 3,
      "solution": "g(h)/g₀ = R²/(R+h)² = 1/4. Taking the positive square root, R+h = 2R, so h = R.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-1-1",
      "chapter": "c1",
      "type": "mcq",
      "q": "A planet has the same mean density as Earth but twice its radius. The escape speed from it is (Earth: 11.2 km/s)",
      "options": [
        "44.8 km/s",
        "22.4 km/s",
        "15.8 km/s",
        "11.2 km/s"
      ],
      "answer": 1,
      "solution": "At fixed density, M = (4/3)πρR³. Escape speed √(2GM/R) ∝ R. Doubling R doubles 11.2 to 22.4 km/s.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-1-2",
      "chapter": "c1",
      "type": "mcq",
      "q": "A planet orbits the Sun at 4 times the Earth's orbital radius. Its time period is",
      "options": [
        "8 years",
        "16 years",
        "4 years",
        "2 years"
      ],
      "answer": 0,
      "solution": "Kepler's third law gives T² ∝ r³. T/Tₑ = 4^(3/2) = 8, so T = 8 years.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-1-3",
      "chapter": "c1",
      "type": "mcq",
      "q": "For a satellite in a circular orbit, the ratio of kinetic energy : potential energy : total energy is",
      "options": [
        "2 : −1 : 1",
        "1 : −2 : −1",
        "−1 : 2 : 1",
        "1 : 2 : 3"
      ],
      "answer": 1,
      "solution": "For a circular orbit, K = GMm/(2r) and U = −GMm/r. E = K+U = −GMm/(2r). Dividing by K gives 1 : −2 : −1.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-1-4",
      "chapter": "c1",
      "type": "mcq",
      "q": "The work done in blowing a soap bubble from radius r to 2r (surface tension T, two surfaces) is",
      "options": [
        "6πr²T",
        "24πr²T",
        "12πr²T",
        "8πr²T"
      ],
      "answer": 1,
      "solution": "Soap bubble has two surfaces. ΔA = 8π[(2r)²−r²] = 24πr². Surface-energy increase = TΔA = 24πr²T.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-1-5",
      "chapter": "c1",
      "type": "mcq",
      "q": "Water flows through a pipe whose cross-section narrows from 4 cm² to 1 cm². The speed in the wide part is 2 m/s. The pressure difference between the two parts is (ρ = 1000 kg/m³)",
      "options": [
        "24 kPa",
        "60 kPa",
        "32 kPa",
        "30 kPa"
      ],
      "answer": 3,
      "solution": "Continuity gives v₂ = A₁v₁/A₂ = 8 m/s. For horizontal ideal flow, Bernoulli gives P₁−P₂ = ½ρ(v₂²−v₁²) = ½×1000×60 = 30,000 Pa.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-1-6",
      "chapter": "c1",
      "type": "mcq",
      "q": "A wire of Young's modulus Y is stretched to a strain ε. The elastic energy stored per unit volume is",
      "options": [
        "Yε²",
        "½Yε²",
        "½Yε",
        "Y/(2ε²)"
      ],
      "answer": 1,
      "solution": "Stress = Yε. Elastic energy per volume = ½×stress×strain = ½Yε².",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-1-7",
      "chapter": "c1",
      "type": "mcq",
      "q": "A small sphere falls through a viscous liquid. If its radius is doubled, its terminal velocity becomes",
      "options": [
        "Unchanged",
        "4 times",
        "2 times",
        "8 times"
      ],
      "answer": 1,
      "solution": "In the Stokes regime, terminal speed v = 2r²(ρₛ−ρ)g/(9η). With all other quantities unchanged, doubling r quadruples v.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-2-0",
      "chapter": "c2",
      "type": "mcq",
      "q": "A monoatomic ideal gas (γ = 5/3) at 300 K is compressed adiabatically to 1/8 of its volume. The final temperature is",
      "options": [
        "2400 K",
        "600 K",
        "1200 K",
        "900 K"
      ],
      "answer": 2,
      "solution": "For a reversible adiabatic change, TV^(γ−1) is constant. T₂ = 300(8)^(2/3) = 300×4 = 1200 K.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-2-1",
      "chapter": "c2",
      "type": "mcq",
      "q": "A Carnot engine works between 127°C and 27°C. Its efficiency is",
      "options": [
        "75%",
        "33%",
        "20%",
        "25%"
      ],
      "answer": 3,
      "solution": "Tₕ = 400 K and T𝚌 = 300 K. Carnot efficiency = 1−T𝚌/Tₕ = 1−300/400 = 0.25 = 25%.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-2-2",
      "chapter": "c2",
      "type": "mcq",
      "q": "At the same temperature, the ratio of the rms speed of hydrogen to that of oxygen molecules is",
      "options": [
        "2 : 1",
        "4 : 1",
        "16 : 1",
        "1 : 4"
      ],
      "answer": 1,
      "solution": "At equal T, vᵣₘₛ = √(3RT/M). H₂ and O₂ molar masses are 2 and 32 g/mol. Ratio √(32/2) = 4.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-2-3",
      "chapter": "c2",
      "type": "mcq",
      "q": "The molar specific heat at constant pressure of a rigid diatomic ideal gas is",
      "options": [
        "5R/2",
        "3R",
        "9R/2",
        "7R/2"
      ],
      "answer": 3,
      "solution": "For a rigid diatomic ideal gas with five active degrees of freedom, Cᵥ = 5R/2. Cₚ = Cᵥ+R = 7R/2.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-2-4",
      "chapter": "c2",
      "type": "mcq",
      "q": "100 g of ice at 0°C is mixed with 100 g of water at 80°C (L = 80 cal/g, s = 1 cal/g°C). The final state is",
      "options": [
        "20°C, all water",
        "40°C, all water",
        "0°C, all ice just melted",
        "0°C, 50 g of ice left"
      ],
      "answer": 2,
      "solution": "Water releases 100×1×80 = 8000 cal cooling to 0°C. Exactly 100×80 = 8000 cal is needed to melt all ice. Final state: liquid water at 0°C.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-2-5",
      "chapter": "c2",
      "type": "mcq",
      "q": "Two rods of equal length L and equal area, with thermal conductivities K and 3K, are joined end to end. The equivalent conductivity of the combination is",
      "options": [
        "3K/2",
        "4K/3",
        "2K",
        "K/2"
      ],
      "answer": 0,
      "solution": "Thermal resistances add: Rₜ = L/(KA)+L/(3KA) = 4L/(3KA). For a 2L rod of effective Kₑ, Rₜ = 2L/(KₑA). Thus Kₑ = 3K/2.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-2-6",
      "chapter": "c2",
      "type": "mcq",
      "q": "A black body at 2000 K has its peak emission at 1.5 μm. At 3000 K the peak wavelength is",
      "options": [
        "2.25 μm",
        "0.67 μm",
        "1.0 μm",
        "1.5 μm"
      ],
      "answer": 2,
      "solution": "Wien's law gives λ₁T₁ = λ₂T₂. λ₂ = 1.5×2000/3000 = 1.0 μm.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-2-7",
      "chapter": "c2",
      "type": "mcq",
      "q": "One mole of an ideal gas is heated at constant pressure so its temperature rises by 10 K (R = 8.31 J/mol·K). The work done by the gas is",
      "options": [
        "41.6 J",
        "83.1 J",
        "8.31 J",
        "831 J"
      ],
      "answer": 1,
      "solution": "At constant pressure, W = PΔV = nRΔT = 1×8.31×10 = 83.1 J.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-3-0",
      "chapter": "c3",
      "type": "mcq",
      "q": "A particle executes SHM given by x = 4 sin(2πt + π/6) cm. Its maximum acceleration is",
      "options": [
        "32π² cm/s²",
        "16π² cm/s²",
        "8π² cm/s²",
        "4π² cm/s²"
      ],
      "answer": 1,
      "solution": "SHM has ω = 2π rad/s and amplitude A = 4 cm. Maximum acceleration = ω²A = 4π²×4 = 16π² cm/s².",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-3-1",
      "chapter": "c3",
      "type": "mcq",
      "q": "A mass m on a spring has time period T. The spring is cut into two equal halves and the same mass is attached to one half. The new time period is",
      "options": [
        "T√2",
        "T/2",
        "T/√2",
        "2T"
      ],
      "answer": 2,
      "solution": "Spring constant is inversely proportional to length for a uniform spring. Half the length doubles k. T′ = 2π√(m/2k) = T/√2.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-3-2",
      "chapter": "c3",
      "type": "mcq",
      "q": "Two identical springs of constant k are joined in series and a mass m is attached. The time period is",
      "options": [
        "2π√(m/4k)",
        "2π√(2m/k)",
        "2π√(m/k)",
        "2π√(m/2k)"
      ],
      "answer": 1,
      "solution": "Two equal springs in series have kₑ = k/2. Thus T = 2π√(m/kₑ) = 2π√(2m/k).",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-3-3",
      "chapter": "c3",
      "type": "mcq",
      "q": "In SHM of amplitude A, the fraction of the total energy that is kinetic at x = A/2 is",
      "options": [
        "1/2",
        "1/4",
        "1/√2",
        "3/4"
      ],
      "answer": 3,
      "solution": "Total energy = ½kA², U = ½kx². K/E = 1−x²/A² = 1−1/4 = 3/4.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-3-4",
      "chapter": "c3",
      "type": "mcq",
      "q": "A string of length 0.5 m and linear density 0.01 kg/m is under a tension of 100 N. Its fundamental frequency is",
      "options": [
        "50 Hz",
        "200 Hz",
        "100 Hz",
        "25 Hz"
      ],
      "answer": 2,
      "solution": "Wave speed = √(T/μ) = √(100/0.01) = 100 m/s. Fundamental frequency = v/(2L) = 100/(1) = 100 Hz.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-3-5",
      "chapter": "c3",
      "type": "mcq",
      "q": "A closed organ pipe of length 0.85 m (speed of sound 340 m/s) is sounded. The frequency of its first overtone is",
      "options": [
        "200 Hz",
        "300 Hz",
        "100 Hz",
        "400 Hz"
      ],
      "answer": 1,
      "solution": "For a pipe closed at one end, f₁ = v/(4L) = 340/(3.4) = 100 Hz. First overtone is the third harmonic, 300 Hz.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-3-6",
      "chapter": "c3",
      "type": "mcq",
      "q": "A source of 500 Hz moves towards a stationary observer at 20 m/s (speed of sound 340 m/s). The observed frequency is",
      "options": [
        "≈ 531 Hz",
        "≈ 500 Hz",
        "≈ 560 Hz",
        "≈ 472 Hz"
      ],
      "answer": 0,
      "solution": "For a source moving towards a stationary observer, f′ = fv/(v−vₛ) = 500×340/320 = 531.25 Hz.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-4-0",
      "chapter": "c4",
      "type": "mcq",
      "q": "A parallel plate capacitor stays connected to a battery while a dielectric slab of constant K fills the space between the plates. The stored energy becomes",
      "options": [
        "Unchanged",
        "K² times",
        "1/K times",
        "K times"
      ],
      "answer": 3,
      "solution": "Battery holds V constant. Dielectric makes C′ = KC. Stored energy U = ½CV² therefore becomes KU.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-4-1",
      "chapter": "c4",
      "type": "mcq",
      "q": "The electric field due to an infinitely long uniformly charged wire varies with distance r from the wire as",
      "options": [
        "∝ r",
        "Independent of r",
        "∝ 1/r",
        "∝ 1/r²"
      ],
      "answer": 2,
      "solution": "Gauss law for a coaxial cylindrical surface of radius r and length L: E(2πrL) = λL/ε₀. Hence E = λ/(2πε₀r) ∝ 1/r.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-4-2",
      "chapter": "c4",
      "type": "mcq",
      "q": "Four equal charges +q sit at the corners of a square of side a. At the centre, the potential and the electric field are",
      "options": [
        "Zero and zero",
        "2√2 kq/a and zero",
        "4√2 kq/a and zero",
        "4kq/a and zero"
      ],
      "answer": 2,
      "solution": "All corners are at r = a/√2. Potentials add as scalars: V = 4kq/r = 4√2 kq/a. Opposite field vectors cancel, so E = 0.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-4-3",
      "chapter": "c4",
      "type": "mcq",
      "q": "Capacitors of 2 μF and 3 μF are connected in series across 10 V. The charge on each is",
      "options": [
        "30 μC",
        "12 μC",
        "6 μC",
        "20 μC"
      ],
      "answer": 1,
      "solution": "Series capacitance Cₑ = (2×3)/(2+3) = 1.2 μF. Common charge Q = CₑV = 12 μC.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-4-4",
      "chapter": "c4",
      "type": "mcq",
      "q": "A wire of resistance R is uniformly stretched to 3 times its length. Its new resistance is",
      "options": [
        "3R",
        "R/3",
        "R/9",
        "9R"
      ],
      "answer": 3,
      "solution": "Assuming constant volume and resistivity, L′ = 3L and A′ = A/3. R′ = ρ(3L)/(A/3) = 9R.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-4-5",
      "chapter": "c4",
      "type": "mcq",
      "q": "In a balanced Wheatstone bridge, P = 10 Ω, Q = 20 Ω and R = 30 Ω (P and Q in one arm, R and S in the other). The value of S is",
      "options": [
        "30 Ω",
        "60 Ω",
        "15 Ω",
        "45 Ω"
      ],
      "answer": 1,
      "solution": "Balanced bridge condition P/Q = R/S. 10/20 = 30/S, yielding S = 60 Ω.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-4-6",
      "chapter": "c4",
      "type": "mcq",
      "q": "A cell of emf 6 V and internal resistance 1 Ω is connected to a 5 Ω resistor. The terminal potential difference is",
      "options": [
        "5 V",
        "4 V",
        "6 V",
        "1 V"
      ],
      "answer": 0,
      "solution": "Total resistance = 5+1 = 6 Ω. I = emf/R = 6/6 = 1 A. Terminal voltage = emf − Ir = 6−1 = 5 V.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-4-7",
      "chapter": "c4",
      "type": "mcq",
      "q": "Two bulbs rated 100 W and 25 W, both for 220 V, are connected in series across 220 V. The power consumed by the 25 W bulb is",
      "options": [
        "25 W",
        "4 W",
        "20 W",
        "16 W"
      ],
      "answer": 3,
      "solution": "Treat the rated bulb resistances as constant: R₁₀₀=V²/100=484 Ω; R₂₅=1936 Ω. I=220/2420=1/11 A. P₂₅=I²R₂₅=1936/121=16 W.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-5-0",
      "chapter": "c5",
      "type": "mcq",
      "q": "A proton and an α-particle with the same kinetic energy enter a uniform magnetic field perpendicular to it. The ratio of their radii r(p) : r(α) is",
      "options": [
        "1 : 4",
        "1 : 1",
        "2 : 1",
        "1 : 2"
      ],
      "answer": 1,
      "solution": "For perpendicular entry, r = √(2mK)/(|q|B). An α particle has about 4mₚ and 2e, so its radius factor is √4/2=1. Radii are equal.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-5-1",
      "chapter": "c5",
      "type": "mcq",
      "q": "Two long parallel wires, 10 cm apart, each carry 10 A in the same direction. The force per unit length between them is",
      "options": [
        "4×10⁻⁴ N/m, repulsive",
        "2×10⁻⁴ N/m, repulsive",
        "2×10⁻⁵ N/m, attractive",
        "2×10⁻⁴ N/m, attractive"
      ],
      "answer": 3,
      "solution": "F/L=μ₀I₁I₂/(2πd)=(2×10⁻⁷)(100)/0.10=2×10⁻⁴ N/m. Same-direction currents attract.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-5-2",
      "chapter": "c5",
      "type": "mcq",
      "q": "A moving coil galvanometer is converted into a voltmeter by connecting",
      "options": [
        "A high resistance in series",
        "A low resistance in parallel",
        "A low resistance in series",
        "A high resistance in parallel"
      ],
      "answer": 0,
      "solution": "A voltmeter must have high resistance to draw little current. Connect a suitably large resistance in series with the galvanometer.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-5-3",
      "chapter": "c5",
      "type": "mcq",
      "q": "A rod of length 0.5 m moves at 4 m/s perpendicular to a uniform field of 0.2 T, with its length perpendicular to both. The induced emf is",
      "options": [
        "0.4 V",
        "4 V",
        "0.1 V",
        "0.8 V"
      ],
      "answer": 0,
      "solution": "Motional emf ε=Blv=0.2×0.5×4=0.4 V because the rod, velocity, and field are mutually perpendicular.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-5-4",
      "chapter": "c5",
      "type": "mcq",
      "q": "The energy stored in a 2 H inductor carrying 3 A is",
      "options": [
        "18 J",
        "9 J",
        "3 J",
        "6 J"
      ],
      "answer": 1,
      "solution": "Inductor energy = ½LI²=½×2×3²=9 J.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-5-5",
      "chapter": "c5",
      "type": "mcq",
      "q": "An LC circuit has L = 1 mH and C = 10 μF. Its resonant angular frequency is",
      "options": [
        "10⁵ rad/s",
        "10⁴ rad/s",
        "10² rad/s",
        "10³ rad/s"
      ],
      "answer": 1,
      "solution": "ω₀=1/√(LC). LC=10⁻³×10⁻⁵=10⁻⁸. Thus ω₀=10⁴ rad/s.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-5-6",
      "chapter": "c5",
      "type": "mcq",
      "q": "An AC voltage is V = 200 sin(100πt) volts. Its rms value and frequency are",
      "options": [
        "200√2 V and 50 Hz",
        "100√2 V and 50 Hz",
        "100√2 V and 100 Hz",
        "200 V and 50 Hz"
      ],
      "answer": 1,
      "solution": "Amplitude V₀=200 V, angular frequency 100π rad/s. Vᵣₘₛ=200/√2=100√2 V and f=100π/(2π)=50 Hz.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-5-7",
      "chapter": "c5",
      "type": "mcq",
      "q": "An ideal step-down transformer has 2000 primary turns and 100 secondary turns. If the primary current is 0.5 A, the secondary current is",
      "options": [
        "20 A",
        "10 A",
        "5 A",
        "0.025 A"
      ],
      "answer": 1,
      "solution": "In an ideal transformer, Iₛ/Iₚ=Nₚ/Nₛ=2000/100=20. Therefore Iₛ=0.5×20=10 A.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-6-0",
      "chapter": "c6",
      "type": "mcq",
      "q": "An object is 30 cm from a convex lens of focal length 20 cm. The image is",
      "options": [
        "60 cm away, virtual, magnification +2",
        "60 cm away, real, magnification −2",
        "12 cm away, real, magnification −0.4",
        "30 cm away, real, magnification −1"
      ],
      "answer": 1,
      "solution": "Using Cartesian signs u=−30 cm, f=+20 cm. 1/v=1/f+1/u=1/20−1/30=1/60. v=+60 cm (real), m=v/u=−2.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-6-1",
      "chapter": "c6",
      "type": "mcq",
      "q": "A prism of angle 60° has a minimum deviation of 30°. Its refractive index is",
      "options": [
        "√3",
        "1.5",
        "√2",
        "2"
      ],
      "answer": 2,
      "solution": "n=sin[(A+δₘ)/2]/sin(A/2)=sin45°/sin30°=√2.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-6-2",
      "chapter": "c6",
      "type": "mcq",
      "q": "The critical angle of a medium with respect to air is 30°. Its refractive index is",
      "options": [
        "√3",
        "√2",
        "1.5",
        "2"
      ],
      "answer": 3,
      "solution": "At the critical angle to air, sin C=1/n. Since sin30°=1/2, n=2.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-6-3",
      "chapter": "c6",
      "type": "mcq",
      "q": "In Young's double slit experiment, λ = 600 nm, D = 1 m and slit separation d = 0.3 mm. The fringe width is",
      "options": [
        "2 mm",
        "4 mm",
        "0.2 mm",
        "1 mm"
      ],
      "answer": 0,
      "solution": "Fringe width β=λD/d=(600×10⁻⁹×1)/(0.3×10⁻³)=2×10⁻³ m=2 mm.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-6-4",
      "chapter": "c6",
      "type": "mcq",
      "q": "Two coherent sources have intensities in the ratio 9 : 1. The ratio I(max) : I(min) is",
      "options": [
        "4 : 1",
        "3 : 1",
        "10 : 8",
        "9 : 1"
      ],
      "answer": 0,
      "solution": "Intensity is proportional to amplitude squared. Amplitudes are in ratio 3:1. Imax/Imin=(3+1)²/(3−1)²=16/4=4.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-6-5",
      "chapter": "c6",
      "type": "mcq",
      "q": "Unpolarised light is incident on glass of refractive index √3 at the polarising (Brewster) angle. This angle is",
      "options": [
        "30°",
        "60°",
        "90°",
        "45°"
      ],
      "answer": 1,
      "solution": "Brewster's law tan iₚ=n₂/n₁=√3 for air to glass. iₚ=60°.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-6-6",
      "chapter": "c6",
      "type": "mcq",
      "q": "An astronomical telescope has objective focal length 100 cm and eyepiece focal length 5 cm. In normal adjustment, the magnifying power and tube length are",
      "options": [
        "20 and 95 cm",
        "5 and 105 cm",
        "0.05 and 100 cm",
        "20 and 105 cm"
      ],
      "answer": 3,
      "solution": "In normal adjustment, magnifying power magnitude = fₒ/fₑ=100/5=20. Tube length=fₒ+fₑ=105 cm.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-7-0",
      "chapter": "c7",
      "type": "mcq",
      "q": "Light of wavelength 248 nm falls on a metal of work function 2 eV (hc = 1240 eV·nm). The stopping potential is",
      "options": [
        "5 V",
        "3 V",
        "2 V",
        "7 V"
      ],
      "answer": 1,
      "solution": "Photon energy=hc/λ=1240/248=5 eV. Maximum kinetic energy=5−2=3 eV; stopping potential=3 V.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-7-1",
      "chapter": "c7",
      "type": "mcq",
      "q": "The de Broglie wavelength of an electron accelerated through 150 V is about",
      "options": [
        "0.1 Å",
        "10 Å",
        "1 Å",
        "12 Å"
      ],
      "answer": 2,
      "solution": "For a nonrelativistic electron, λ(Å)≈12.27/√V. At 150 V, λ≈12.27/12.25≈1 Å.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-7-2",
      "chapter": "c7",
      "type": "mcq",
      "q": "The energy of the photon emitted when a hydrogen atom drops from n = 3 to n = 2 is",
      "options": [
        "12.1 eV",
        "10.2 eV",
        "0.66 eV",
        "1.89 eV"
      ],
      "answer": 3,
      "solution": "Hydrogen level energy Eₙ=−13.6/n² eV. Photon energy=13.6(1/2²−1/3²)=13.6×5/36≈1.89 eV.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-7-3",
      "chapter": "c7",
      "type": "mcq",
      "q": "The ratio of the radius of the 2nd orbit of He⁺ to the radius of the 1st orbit of hydrogen is",
      "options": [
        "4 : 1",
        "2 : 1",
        "1 : 1",
        "1 : 2"
      ],
      "answer": 1,
      "solution": "Bohr radius rₙ=n²a₀/Z. He⁺ at n=2 has r=4a₀/2=2a₀; H at n=1 has r=a₀. Ratio 2:1.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-7-4",
      "chapter": "c7",
      "type": "mcq",
      "q": "A radioactive sample has a half-life of 20 minutes. The fraction undecayed after 1 hour is",
      "options": [
        "1/6",
        "1/3",
        "1/16",
        "1/8"
      ],
      "answer": 3,
      "solution": "Three half-lives elapse in 60 minutes. Remaining fraction=(1/2)³=1/8.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-7-5",
      "chapter": "c7",
      "type": "mcq",
      "q": "A nucleus has a mass defect of 0.03 u (1 u = 931.5 MeV). Its binding energy is",
      "options": [
        "≈ 31 MeV",
        "≈ 27.9 MeV",
        "≈ 2.79 MeV",
        "≈ 279 MeV"
      ],
      "answer": 1,
      "solution": "Binding energy=Δmc²=0.03×931.5 MeV=27.945 MeV≈27.9 MeV.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-7-6",
      "chapter": "c7",
      "type": "mcq",
      "q": "When a p–n junction is forward biased,",
      "options": [
        "The barrier potential increases",
        "The current is negligible",
        "The depletion region becomes wider",
        "The depletion region becomes narrower"
      ],
      "answer": 3,
      "solution": "Forward bias opposes the built-in electric field, lowers the junction barrier and reduces the depletion-region width.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-7-7",
      "chapter": "c7",
      "type": "mcq",
      "q": "A nucleus ²³⁸₉₂U emits one α-particle and two β⁻ particles. The resulting nucleus has",
      "options": [
        "Z = 88, A = 234",
        "Z = 92, A = 234",
        "Z = 90, A = 234",
        "Z = 92, A = 238"
      ],
      "answer": 1,
      "solution": "α emission changes A by −4 and Z by −2. Two β⁻ emissions each increase Z by one without changing A. Final A=234 and Z=92.",
      "level": "Standard",
      "origin": "DK practice bank"
    },
    {
      "id": "old-8-0",
      "chapter": "c8",
      "type": "mcq",
      "q": "A body stays at rest or in uniform motion unless a net external force acts on it. This is",
      "options": [
        "Newton's second law",
        "Newton's first law",
        "Newton's third law",
        "The law of gravitation"
      ],
      "answer": 1,
      "solution": "Newton’s first law states that velocity remains constant in an inertial frame when net external force is zero.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-8-1",
      "chapter": "c8",
      "type": "mcq",
      "q": "The net force needed to give a 2 kg mass an acceleration of 3 m/s² is",
      "options": [
        "1.5 N",
        "5 N",
        "6 N",
        "9 N"
      ],
      "answer": 2,
      "solution": "Newton’s second law Fnet=ma=2×3=6 N.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-8-2",
      "chapter": "c8",
      "type": "mcq",
      "q": "A constant force of 10 N acts for 4 s on a 5 kg body initially at rest. Its final speed is",
      "options": [
        "2 m/s",
        "4 m/s",
        "8 m/s",
        "20 m/s"
      ],
      "answer": 2,
      "solution": "Acceleration=F/m=10/5=2 m/s². Starting from rest, v=u+at=0+2×4=8 m/s.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-8-3",
      "chapter": "c8",
      "type": "mcq",
      "q": "A 60 kg person stands in a lift accelerating upward at 2 m/s². Taking g = 10 m/s², the normal force on the person is",
      "options": [
        "720 N",
        "600 N",
        "480 N",
        "1200 N"
      ],
      "answer": 0,
      "solution": "Taking upward as positive: N−mg=ma. Therefore N=m(g+a)=60×12=720 N.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-8-4",
      "chapter": "c8",
      "type": "mcq",
      "q": "A 4 kg block rests on a rough horizontal surface with coefficient of static friction 0.5. Taking g = 10 m/s², the maximum static friction is",
      "options": [
        "10 N",
        "20 N",
        "40 N",
        "2 N"
      ],
      "answer": 1,
      "solution": "On a horizontal surface with no other vertical forces, N=mg=40 N. Limiting static friction=μₛN=0.5×40=20 N.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-8-5",
      "chapter": "c8",
      "type": "mcq",
      "q": "The action and reaction forces in Newton's third law act on",
      "options": [
        "Different bodies and are unequal",
        "The same body and cancel out",
        "The same body and are unequal",
        "Different bodies and are equal in magnitude"
      ],
      "answer": 3,
      "solution": "Newton’s third law: interaction forces are equal and opposite but act on two different bodies, so they do not cancel on one body.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-8-6",
      "chapter": "c8",
      "type": "mcq",
      "q": "A block slides down a smooth incline of 30°. Taking g = 10 m/s², its acceleration is",
      "options": [
        "5 m/s²",
        "10 m/s²",
        "8.66 m/s²",
        "2.5 m/s²"
      ],
      "answer": 0,
      "solution": "Resolve weight down the incline: mg sin30°. With zero friction, a=g sin30°=10×0.5=5 m/s².",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-8-7",
      "chapter": "c8",
      "type": "mcq",
      "q": "Masses of 2 kg and 3 kg hang from a light string over a smooth pulley. Taking g = 10 m/s², the acceleration of the system is",
      "options": [
        "1 m/s²",
        "2 m/s²",
        "5 m/s²",
        "10 m/s²"
      ],
      "answer": 1,
      "solution": "Atwood machine: net driving force=(3−2)g=10 N. Total inertia=3+2=5 kg. Acceleration=10/5=2 m/s².",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-9-0",
      "chapter": "c9",
      "type": "mcq",
      "q": "A force of 10 N moves a body 5 m, at an angle of 60° to the force. The work done is",
      "options": [
        "50 J",
        "25 J",
        "43.3 J",
        "0 J"
      ],
      "answer": 1,
      "solution": "W=Fs cosθ=10×5×cos60°=25 J.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-9-1",
      "chapter": "c9",
      "type": "mcq",
      "q": "The kinetic energy of a 2 kg body moving at 3 m/s is",
      "options": [
        "3 J",
        "6 J",
        "9 J",
        "18 J"
      ],
      "answer": 2,
      "solution": "K=½mv²=½×2×3²=9 J.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-9-2",
      "chapter": "c9",
      "type": "mcq",
      "q": "The work done by the centripetal force in uniform circular motion is",
      "options": [
        "Zero",
        "Positive",
        "Negative",
        "Dependent on the radius"
      ],
      "answer": 0,
      "solution": "The centripetal force is perpendicular to instantaneous displacement in uniform circular motion. dW=F·ds=0.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-9-3",
      "chapter": "c9",
      "type": "mcq",
      "q": "A machine lifts a 100 kg load through 10 m in 20 s. Taking g = 10 m/s², its power is",
      "options": [
        "50 W",
        "500 W",
        "1000 W",
        "5000 W"
      ],
      "answer": 1,
      "solution": "Work=mgh=100×10×10=10,000 J. Average power=W/t=10,000/20=500 W.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-9-4",
      "chapter": "c9",
      "type": "mcq",
      "q": "The work-energy theorem states that",
      "options": [
        "Net work done equals the change in kinetic energy",
        "Net work done equals the change in momentum",
        "Net work done is always zero",
        "Net work done equals the change in potential energy only"
      ],
      "answer": 0,
      "solution": "Net work is the integral of net force along displacement. Newton's second law yields Wnet=½mv²−½mu²=ΔK.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-9-5",
      "chapter": "c9",
      "type": "mcq",
      "q": "A spring of constant 200 N/m is compressed by 0.1 m. The energy stored in it is",
      "options": [
        "0.1 J",
        "2 J",
        "20 J",
        "1 J"
      ],
      "answer": 3,
      "solution": "Spring energy=½kx²=½×200×0.1²=1 J.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-9-6",
      "chapter": "c9",
      "type": "mcq",
      "q": "A body falls freely from 20 m. Taking g = 10 m/s² and ignoring air resistance, its speed just before hitting the ground is",
      "options": [
        "10 m/s",
        "20 m/s",
        "40 m/s",
        "200 m/s"
      ],
      "answer": 1,
      "solution": "Starting from rest, mgh=½mv². v=√(2gh)=√(2×10×20)=20 m/s.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-9-7",
      "chapter": "c9",
      "type": "mcq",
      "q": "If the speed of a body is doubled, its kinetic energy",
      "options": [
        "Doubles",
        "Halves",
        "Becomes eight times",
        "Becomes four times"
      ],
      "answer": 3,
      "solution": "K=½mv² is proportional to speed squared. Doubling v makes K′=4K.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-10-0",
      "chapter": "c10",
      "type": "mcq",
      "q": "Particles of 1 kg at x = 0 and 3 kg at x = 4 m have their centre of mass at",
      "options": [
        "1 m",
        "2 m",
        "3 m",
        "4 m"
      ],
      "answer": 2,
      "solution": "xCM=(m₁x₁+m₂x₂)/(m₁+m₂)=(1×0+3×4)/4=3 m.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-10-1",
      "chapter": "c10",
      "type": "mcq",
      "q": "The moment of inertia of a uniform solid disc of mass M and radius R about its central axis, perpendicular to its plane, is",
      "options": [
        "MR²",
        "¼MR²",
        "(2/5)MR²",
        "½MR²"
      ],
      "answer": 3,
      "solution": "For a uniform disc, integrate r²dm across rings: I=½MR² about the central perpendicular axis.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-10-2",
      "chapter": "c10",
      "type": "mcq",
      "q": "A force of 10 N acts perpendicular to a lever arm of 0.5 m. The torque is",
      "options": [
        "5 N·m",
        "2.5 N·m",
        "10 N·m",
        "20 N·m"
      ],
      "answer": 0,
      "solution": "Torque magnitude τ=rF sinθ=0.5×10×sin90°=5 N·m.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-10-3",
      "chapter": "c10",
      "type": "mcq",
      "q": "Angular momentum of a system is conserved when",
      "options": [
        "The net external force is zero",
        "The net external torque is zero",
        "The kinetic energy is constant",
        "The angular velocity is constant"
      ],
      "answer": 1,
      "solution": "dL/dt=τext. If net external torque is zero, total angular momentum remains constant.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-10-4",
      "chapter": "c10",
      "type": "mcq",
      "q": "The moment of inertia of a thin ring of mass M and radius R about its central axis, perpendicular to its plane, is",
      "options": [
        "½MR²",
        "MR²",
        "¼MR²",
        "(2/5)MR²"
      ],
      "answer": 1,
      "solution": "All mass in a thin ring lies at radius R, so I=Σmr²=MR².",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-10-5",
      "chapter": "c10",
      "type": "mcq",
      "q": "The moment of inertia of a uniform solid sphere about a diameter is",
      "options": [
        "½MR²",
        "(2/3)MR²",
        "MR²",
        "(2/5)MR²"
      ],
      "answer": 3,
      "solution": "Integrating distance squared from a central diameter throughout a uniform solid sphere gives I=(2/5)MR².",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-10-6",
      "chapter": "c10",
      "type": "mcq",
      "q": "An ice skater spins faster when she pulls her arms in because",
      "options": [
        "Her torque increases",
        "Her mass decreases",
        "Her moment of inertia decreases while angular momentum stays constant",
        "Her weight decreases"
      ],
      "answer": 2,
      "solution": "With negligible external torque, Iω is conserved. Pulling arms in reduces I, so angular speed increases.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "id": "old-10-7",
      "chapter": "c10",
      "type": "mcq",
      "q": "The relation between torque τ, moment of inertia I and angular acceleration α is",
      "options": [
        "τ = Iα",
        "τ = Iω",
        "τ = I/α",
        "τ = α/I"
      ],
      "answer": 0,
      "solution": "For rotation about a fixed axis with constant moment of inertia, τnet=dL/dt=Iα.",
      "level": "Foundation",
      "origin": "DK practice bank"
    },
    {
      "chapter": "c0",
      "type": "numeric",
      "q": "A motorbike accelerates uniformly from 4 m/s to 16 m/s in 6 s. Find its displacement in metres.",
      "answer": 60,
      "solution": "Average velocity=(4+16)/2=10 m/s. Displacement=10×6=60 m.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-0"
    },
    {
      "chapter": "c0",
      "type": "numeric",
      "q": "A projectile is fired at 20 m/s at 30° above level ground. Take g=10 m/s² and ignore air resistance. Find maximum height in metres.",
      "answer": 5,
      "solution": "Vertical launch speed=20 sin30°=10 m/s. At the top vᵧ=0. H=uᵧ²/(2g)=100/20=5 m.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-1"
    },
    {
      "chapter": "c1",
      "type": "numeric",
      "q": "A satellite is in circular orbit at height R above a planet of radius R. Express local g as a percentage of surface gravity.",
      "answer": 25,
      "solution": "Orbital radius=2R. g/g₀=(R/(2R))²=1/4. This is 25%.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-2"
    },
    {
      "chapter": "c1",
      "type": "numeric",
      "q": "Water flows through a horizontal pipe of cross-sectional area 6 cm² at 3 m/s. Find speed in m/s at a 2 cm² section.",
      "answer": 9,
      "solution": "For incompressible steady flow A₁v₁=A₂v₂. v₂=(6/2)×3=9 m/s.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-3"
    },
    {
      "chapter": "c2",
      "type": "numeric",
      "q": "Two moles of ideal gas are heated at constant pressure by 50 K. Use R=8 J/(mol·K). Find work done by gas in joules.",
      "answer": 800,
      "solution": "W=nRΔT=2×8×50=800 J.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-4"
    },
    {
      "chapter": "c2",
      "type": "numeric",
      "q": "A heat engine absorbs 600 J from a reservoir and rejects 420 J per cycle. Find efficiency as a percentage.",
      "answer": 30,
      "solution": "W=Qₕ−Q𝚌=180 J. Efficiency=W/Qₕ=180/600=0.30=30%.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-5"
    },
    {
      "chapter": "c3",
      "type": "numeric",
      "q": "A 0.25 kg mass attached to a 100 N/m spring oscillates without damping. Find angular frequency in rad/s.",
      "answer": 20,
      "solution": "ω=√(k/m)=√(100/0.25)=√400=20 rad/s.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-6"
    },
    {
      "chapter": "c3",
      "type": "numeric",
      "q": "A wave has frequency 250 Hz and wavelength 0.8 m. Find wave speed in m/s.",
      "answer": 200,
      "solution": "v=fλ=250×0.8=200 m/s.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-7"
    },
    {
      "chapter": "c4",
      "type": "numeric",
      "q": "Two resistors of 6 Ω and 3 Ω are connected in parallel across a 12 V ideal battery. Find total current in amperes.",
      "answer": 6,
      "solution": "Rₑ=(6×3)/(6+3)=2 Ω. Total I=V/Rₑ=12/2=6 A.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-8"
    },
    {
      "chapter": "c4",
      "type": "numeric",
      "q": "A 4 μF capacitor is charged to 50 V. Find its stored energy in millijoules.",
      "answer": 5,
      "solution": "U=½CV²=½(4×10⁻⁶)×2500=0.005 J=5 mJ.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-9"
    },
    {
      "chapter": "c5",
      "type": "numeric",
      "q": "A square coil has 50 turns, area 0.02 m² per turn and field normal to its plane. The field changes uniformly from 0.1 T to 0.5 T in 0.2 s. Find magnitude of induced emf in volts.",
      "answer": 2,
      "solution": "|ε|=NA|ΔB|/Δt=50×0.02×0.4/0.2=2 V.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-10"
    },
    {
      "chapter": "c5",
      "type": "numeric",
      "q": "An ideal 10 H inductor carries 2 A. Find magnetic energy in joules.",
      "answer": 20,
      "solution": "U=½LI²=½×10×4=20 J.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-11"
    },
    {
      "chapter": "c6",
      "type": "numeric",
      "q": "A convex lens has focal length 15 cm. An object is 30 cm in front of it. Find real image distance in centimetres.",
      "answer": 30,
      "solution": "u=−30 cm and f=+15 cm. 1/v=1/f+1/u=1/15−1/30=1/30. v=+30 cm.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-12"
    },
    {
      "chapter": "c6",
      "type": "numeric",
      "q": "A light ray enters glass of refractive index 1.5 from vacuum. If c=3×10⁸ m/s, find speed in units of 10⁸ m/s.",
      "answer": 2,
      "solution": "v=c/n=3×10⁸/1.5=2×10⁸ m/s. Requested numerical value is 2.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-13"
    },
    {
      "chapter": "c7",
      "type": "numeric",
      "q": "A metal has work function 2.5 eV. Incident photons have energy 6.5 eV. Find stopping potential magnitude in volts.",
      "answer": 4,
      "solution": "Einstein equation Kmax=6.5−2.5=4 eV. Stopping potential magnitude=4 V.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-14"
    },
    {
      "chapter": "c7",
      "type": "numeric",
      "q": "A radioactive sample initially contains 1600 nuclei. How many nuclei are expected to remain after four half-lives?",
      "answer": 100,
      "solution": "Remaining number N=N₀/2⁴=1600/16=100.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-15"
    },
    {
      "chapter": "c8",
      "type": "numeric",
      "q": "A 5 kg block on a horizontal surface is pulled horizontally by 30 N. Kinetic friction is 10 N. Find acceleration in m/s².",
      "answer": 4,
      "solution": "Net horizontal force=30−10=20 N. a=20/5=4 m/s².",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-16"
    },
    {
      "chapter": "c8",
      "type": "numeric",
      "q": "A 2 kg and a 6 kg mass hang from a massless string over an ideal pulley. Take g=10 m/s². Find string tension in newtons.",
      "answer": 30,
      "solution": "a=(6−2)g/(6+2)=5 m/s². For the lighter mass, T−2g=2a. T=20+10=30 N.",
      "level": "Advanced",
      "origin": "Original DK practice",
      "id": "new-17"
    },
    {
      "chapter": "c9",
      "type": "numeric",
      "q": "A particle of mass 2 kg moving at 5 m/s stops under a constant opposing force. Find work done by the net force in joules.",
      "answer": -25,
      "solution": "Initial kinetic energy=½×2×25=25 J. Final K=0. Net work=ΔK=−25 J.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-18"
    },
    {
      "chapter": "c9",
      "type": "numeric",
      "q": "A motor lifts a 40 kg mass vertically at constant 3 m/s. Use g=10 m/s². Find mechanical power in watts.",
      "answer": 1200,
      "solution": "Required lifting force=mg=400 N. Power=Fv=400×3=1200 W.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-19"
    },
    {
      "chapter": "c10",
      "type": "numeric",
      "q": "A uniform solid disc of mass 4 kg and radius 0.5 m rotates at 8 rad/s. Find rotational kinetic energy in joules.",
      "answer": 16,
      "solution": "I=½MR²=½×4×0.25=0.5 kg m². K=½Iω²=½×0.5×64=16 J.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-20"
    },
    {
      "chapter": "c10",
      "type": "numeric",
      "q": "A 2 kg particle is at x=−2 m; a 6 kg particle is at x=2 m. Find the x-coordinate of their centre of mass in metres.",
      "answer": 1,
      "solution": "xCM=[2(−2)+6(2)]/(2+6)=8/8=1 m.",
      "level": "Standard",
      "origin": "Original DK practice",
      "id": "new-21"
    },
    {
      "chapter": "c8",
      "type": "multi",
      "q": "A block rests on a rough horizontal table. A horizontal force is gradually increased, but remains below limiting static friction. Select all true statements.",
      "options": [
        "Static friction equals the applied force in magnitude.",
        "The block accelerates at F/m.",
        "The normal reaction equals mg.",
        "Static friction must always equal μₛmg."
      ],
      "answer": [
        0,
        2
      ],
      "solution": "Below the limiting friction, static friction self-adjusts to balance the applied force. Net horizontal force and acceleration are zero. With no other vertical force, N=mg. The maximum static friction is μₛmg, not its value in every situation.",
      "level": "Advanced",
      "origin": "Original DK practice",
      "id": "new-22"
    },
    {
      "chapter": "c9",
      "type": "multi",
      "q": "A small bead slides without friction on a stationary track under gravity. Select all true statements.",
      "options": [
        "The normal force does no work.",
        "Gravity does work dependent only on height change.",
        "Mechanical energy remains constant.",
        "Speed is independent of height along the track."
      ],
      "answer": [
        0,
        1,
        2
      ],
      "solution": "The stationary smooth track exerts a normal force perpendicular to velocity. Gravity is conservative and Wg=−ΔU, so K+U remains constant. Speed generally changes with height.",
      "level": "Advanced",
      "origin": "Original DK practice",
      "id": "new-23"
    },
    {
      "chapter": "c10",
      "type": "multi",
      "q": "A uniform solid cylinder rolls without slipping down a rough stationary incline. Assume rolling resistance is negligible. Select all true statements.",
      "options": [
        "Static friction does no work at the instantaneous point of contact.",
        "vCM=Rω.",
        "Its acceleration equals g sinθ.",
        "Rotational kinetic energy is nonzero."
      ],
      "answer": [
        0,
        1,
        3
      ],
      "solution": "The contact point is instantaneously at rest. Rolling constraint gives vCM=Rω. Energy is divided into translation and rotation. For I=½MR², a=g sinθ/(1+½)=(2/3)g sinθ.",
      "level": "Advanced",
      "origin": "Original DK practice",
      "id": "new-24"
    },
    {
      "chapter": "c4",
      "type": "multi",
      "q": "Two identical capacitors are first connected in parallel and then in series, each combination connected to the same ideal voltage V. Select all true statements.",
      "options": [
        "Parallel equivalent capacitance is 2C.",
        "Series equivalent capacitance is C/2.",
        "The stored energy of the parallel combination is four times the series energy.",
        "In series each capacitor has voltage V."
      ],
      "answer": [
        0,
        1,
        2
      ],
      "solution": "Cparallel=2C and Cseries=C/2. Total energy is ½CeqV², so the energy ratio is four. Equal series capacitors divide voltage equally: V/2 each.",
      "level": "Advanced",
      "origin": "Original DK practice",
      "id": "new-25"
    }
  ],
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
  "guides": [
    {
      "title": "Gravitation · satellite orbit radii",
      "exam": "JEE Advanced 2023 · Paper 1 · Physics Q7",
      "url": "https://jeeadv.ac.in/past_qps/2023_1_English.pdf",
      "answer": "3R/5",
      "solution": "Open Physics Q7 in the official paper. The initial orbital radius is rₚ = R + R/3 = 4R/3. Since g = GM/r², (rQ/rₚ)² = gₚ/gQ = 36/25. Hence rQ = (6/5)(4R/3) = 8R/5. Subtract the Earth’s radius to obtain altitude hQ = 3R/5."
    },
    {
      "title": "Modern Physics · photon energy and atomic number",
      "exam": "JEE Advanced 2023 · Paper 1 · Physics Q8",
      "url": "https://jeeadv.ac.in/past_qps/2023_1_English.pdf",
      "answer": "3",
      "solution": "Open Physics Q8. The work function is 1240/310 = 4 eV. The photon supplies 4 + 1.95 = 5.95 eV. For the stated hydrogen-like transition, ΔE = 13.6Z²(1/9 − 1/16) eV ≈ 0.66111Z² eV. Therefore Z² = 9 and Z = 3."
    },
    {
      "title": "Thermal Physics · internal energy of gas mixture",
      "exam": "JEE Advanced 2023 · Paper 1 · Physics Q11",
      "url": "https://jeeadv.ac.in/past_qps/2023_1_English.pdf",
      "answer": "121 J",
      "solution": "Open Physics Q11. For the stated constant-pressure heating, W = 3RΔT = 66 J, giving RΔT = 22 J. The mixture’s total constant-volume heat capacity is 2(3R/2) + 1(5R/2) = 11R/2. Thus ΔU = (11/2)(22) = 121 J."
    }
  ]
};

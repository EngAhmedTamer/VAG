/* =====================================================================
   VAGenus — BUSINESS CONFIGURATION
   ---------------------------------------------------------------------
   This is the only file you need to edit to run the site.
   Change the WhatsApp number, prices, services, parts and opening hours
   here. No database or backend is required.
   ===================================================================== */

window.VAGENUS_CONFIG = {
  business: {
    name: "VAGenus",
    tagline: "Precision. Performance. Perfection.",

    // REQUIRED: your WhatsApp Business number in international format,
    // digits only, no "+" or spaces. Example for Egypt: "201001234567".
    // Orders cannot be sent until this is filled in.
    whatsappNumber: "",

    phone: "",            // shown on the contact section, e.g. "+20 100 123 4567"
    email: "",            // e.g. "hello@vagenus.com"
    address: "",          // e.g. "Workshop 12, Industrial Zone, Cairo"
    mapsUrl: "",          // optional Google Maps link
    currency: "EGP",
    instagram: "",
  },

  /* ---------- Appointment schedule ----------
     0 = Sunday … 6 = Saturday. null = closed that day.
     Slots are generated between open and close every `slotMinutes`. */
  schedule: {
    slotMinutes: 60,
    daysAhead: 30,                 // how far ahead customers can book
    minNoticeHours: 2,             // no slots sooner than this from now
    hours: {
      0: { open: "10:00", close: "19:00" },
      1: { open: "10:00", close: "19:00" },
      2: { open: "10:00", close: "19:00" },
      3: { open: "10:00", close: "19:00" },
      4: { open: "10:00", close: "19:00" },
      5: null,                     // Friday closed
      6: { open: "11:00", close: "17:00" },
    },
    closedDates: [                 // holidays, "YYYY-MM-DD"
      // "2026-12-25",
    ],
  },

  serviceMethods: [
    { id: "workshop", label: "Workshop visit", note: "Bring the car to our workshop" },
    { id: "mobile",   label: "Mobile service", note: "We come to your location (coding & light jobs)" },
    { id: "remote",   label: "Remote coding",  note: "Online session with an OBD interface" },
    { id: "pickup",   label: "Parts pickup / delivery", note: "For spare parts orders" },
  ],

  /* ---------- Vehicles ---------- */
  brands: [
    { id: "vw",      name: "Volkswagen", short: "VW",
      models: ["Golf", "Passat", "Tiguan", "Polo", "Jetta", "Touareg", "T-Roc", "Arteon"],
      years: [2008, 2026] },
    { id: "audi",    name: "Audi", short: "AUDI",
      models: ["A3", "A4", "A5", "A6", "A7", "A8", "Q3", "Q5", "Q7", "Q8", "RS Models"],
      years: [2008, 2026] },
    { id: "seat",    name: "SEAT", short: "SEAT",
      models: ["Ibiza", "Leon", "Ateca", "Arona"], years: [2010, 2026] },
    { id: "cupra",   name: "CUPRA", short: "CUPRA",
      models: ["Formentor", "Leon", "Born", "Ateca"], years: [2018, 2026] },
    { id: "skoda",   name: "Škoda", short: "ŠKODA",
      models: ["Octavia", "Superb", "Fabia", "Kodiaq", "Karoq"], years: [2010, 2026] },
    { id: "porsche", name: "Porsche", short: "PORSCHE",
      models: ["911", "Cayenne", "Macan", "Panamera", "Taycan"], years: [2010, 2026] },
  ],
  // Per-model year overrides (optional): "brandId:Model": [from, to]
  modelYears: {
    "vw:T-Roc": [2017, 2026], "vw:Arteon": [2017, 2026],
    "cupra:Born": [2021, 2026], "cupra:Formentor": [2020, 2026],
    "seat:Arona": [2017, 2026], "seat:Ateca": [2016, 2026],
    "skoda:Kodiaq": [2016, 2026], "skoda:Karoq": [2017, 2026],
    "porsche:Taycan": [2019, 2026], "audi:Q8": [2018, 2026],
  },
  engines: ["1.0 TSI", "1.2 TSI", "1.4 TSI", "1.5 TSI", "1.8 TSI", "2.0 TSI", "2.0 TDI", "3.0 TDI", "Electric", "Other"],

  /* ---------- Coding & Programming ----------
     price = starting price. duration in minutes.
     brands = which brand ids it applies to ("all" for every brand). */
  coding: [
    { id: "ecu-coding", name: "ECU Coding", icon: "chip", price: 800, duration: 45, brands: "all",
      desc: "Long and adaptation coding of control units after retrofits, module swaps or configuration changes.",
      compat: "All MQB / MQB-Evo / MLB platforms" },
    { id: "ecu-programming", name: "ECU Programming", icon: "flash", price: 1500, duration: 90, brands: "all",
      desc: "Official software updates and flashing of engine, gearbox and comfort modules with stable power supply.",
      compat: "Most VAG ECUs from 2008 onward" },
    { id: "vcds", name: "VCDS Coding", icon: "terminal", price: 500, duration: 30, brands: "all",
      desc: "Classic VCDS coding sessions for comfort, lighting and convenience tweaks.",
      compat: "VW, Audi, SEAT, CUPRA, Škoda" },
    { id: "odis", name: "ODIS Diagnostics", icon: "scan", price: 900, duration: 60, brands: "all",
      desc: "Dealer-level guided diagnostics, guided functions and component tests with ODIS.",
      compat: "All VAG brands incl. Porsche (PIWIS on request)" },
    { id: "feature-activation", name: "VAG Feature Activation", icon: "toggle", price: 600, duration: 40, brands: "all",
      desc: "Unlock factory features your car already has the hardware for — lighting, comfort, display options.",
      compat: "Hardware dependent — we check your VIN first" },
    { id: "hidden-features", name: "Hidden Features Activation", icon: "eye", price: 700, duration: 45, brands: "all",
      desc: "Package of popular hidden menus: lap timer, traffic sign display, mirror dip, window comfort and more.",
      compat: "MQB, MQB-Evo, MLB-Evo" },
    { id: "carplay", name: "Apple CarPlay Activation", icon: "phone", price: 1200, duration: 40, brands: "all",
      desc: "App-Connect activation for Apple CarPlay on compatible MIB2 / MIB3 head units.",
      compat: "MIB2.5 / MIB3 units" },
    { id: "android-auto", name: "Android Auto Activation", icon: "phone", price: 1200, duration: 40, brands: "all",
      desc: "App-Connect activation for Android Auto, including wireless on supported MIB3 units.",
      compat: "MIB2.5 / MIB3 units" },
    { id: "cockpit", name: "Virtual Cockpit Customization", icon: "gauge", price: 900, duration: 45, brands: ["vw", "audi", "seat", "cupra", "skoda"],
      desc: "Sport / RS layouts, startup animations, extra views and needle styles on the digital cluster.",
      compat: "Active Info Display / Audi Virtual Cockpit / Digital Cockpit" },
    { id: "needle-sweep", name: "Needle Sweep", icon: "gauge", price: 300, duration: 15, brands: "all",
      desc: "Gauge staging on ignition — a classic performance touch for analogue and digital clusters.",
      compat: "Most clusters from 2012 onward" },
    { id: "coming-home", name: "Coming Home / Leaving Home", icon: "light", price: 350, duration: 20, brands: "all",
      desc: "Enable and tune approach lighting duration and which lights take part.",
      compat: "Cars with automatic light switch" },
    { id: "soundaktor", name: "Soundaktor Configuration", icon: "sound", price: 450, duration: 25, brands: ["vw", "audi", "seat", "cupra", "skoda"],
      desc: "Adjust or disable the engine sound actuator for a cleaner cabin acoustic.",
      compat: "GTI, R, S, RS, CUPRA models" },
    { id: "start-stop", name: "Start/Stop Configuration", icon: "power", price: 400, duration: 20, brands: "all",
      desc: "Remember your last Start/Stop setting or disable the system by default.",
      compat: "All cars with Start/Stop" },
    { id: "performance", name: "Performance Software", icon: "bolt", price: 9500, duration: 180, brands: "all",
      desc: "Stage 1 / Stage 2 calibrations with data logging before and after. Gearbox software available.",
      compat: "TSI / TDI engines — consultation required" },
    { id: "fault-diag", name: "Fault Code Diagnosis", icon: "warning", price: 400, duration: 30, brands: "all",
      desc: "Full scan of every module, fault interpretation and a clear repair plan.",
      compat: "All VAG brands" },
    { id: "module-adapt", name: "Module Adaptation", icon: "puzzle", price: 700, duration: 45, brands: "all",
      desc: "Component protection, key and module adaptation after replacement or retrofit.",
      compat: "Depends on module and immobilizer generation" },
  ],

  /* ---------- Maintenance & Automotive Services ---------- */
  maintenance: [
    { id: "inspection", name: "Full Vehicle Inspection", icon: "clipboard", price: 750, duration: 60,
      desc: "Multi-point inspection of engine, gearbox, brakes, suspension, fluids and electronics with a written report." },
    { id: "diagnostics", name: "Computer Diagnostics", icon: "scan", price: 400, duration: 30,
      desc: "Full module scan with ODIS / VCDS and a clear explanation of every fault." },
    { id: "oil", name: "Engine Oil Change", icon: "oil", price: 600, duration: 40,
      desc: "VW 504/507 or 508/509 spec oil and genuine filter. Service reset included. Labour price — oil quoted by capacity." },
    { id: "dsg-oil", name: "DSG Gearbox Oil Change", icon: "gear", price: 1800, duration: 90,
      desc: "DQ250 / DQ381 / DQ500 wet-clutch service with filter and basic settings. DQ200 inspection on request." },
    { id: "transmission", name: "Transmission Service", icon: "gear", price: 2200, duration: 120,
      desc: "Automatic, Tiptronic and Haldex service, adaptation and test drive." },
    { id: "brake-pads", name: "Brake Pads Replacement", icon: "brake", price: 500, duration: 45,
      desc: "Per axle, including EPB service mode, cleaning and bedding." },
    { id: "brake-discs", name: "Brake Disc Replacement", icon: "brake", price: 800, duration: 60,
      desc: "Per axle, hub cleaning and runout check." },
    { id: "battery", name: "Battery Replacement", icon: "battery", price: 300, duration: 30,
      desc: "AGM / EFB fitting with battery coding in the energy management module." },
    { id: "spark-plugs", name: "Spark Plug Replacement", icon: "spark", price: 450, duration: 45,
      desc: "OEM-spec plugs, torque to spec, coil pack inspection." },
    { id: "timing-belt", name: "Timing Belt Replacement", icon: "belt", price: 3500, duration: 240,
      desc: "Belt, tensioner and idlers with locking tools and timing verification." },
    { id: "water-pump", name: "Water Pump Replacement", icon: "drop", price: 2000, duration: 180,
      desc: "Including the thermostat housing check, G13 coolant and bleeding." },
    { id: "cooling", name: "Cooling System Service", icon: "drop", price: 900, duration: 60,
      desc: "Pressure test, coolant replacement and leak inspection." },
    { id: "ac", name: "Air Conditioning Service", icon: "snow", price: 700, duration: 60,
      desc: "Recover, vacuum, recharge with R134a / R1234yf, plus cabin filter check." },
    { id: "suspension", name: "Suspension Inspection", icon: "spring", price: 400, duration: 40,
      desc: "Bushes, ball joints, shocks and alignment check with a report." },
    { id: "engine", name: "Engine Maintenance", icon: "engine", price: 1200, duration: 120,
      desc: "Carbon cleaning, PCV, ignition and intake inspection for TSI and TDI engines." },
  ],

  /* ---------- Spare Parts ---------- */
  partCategories: [
    "Engine Parts", "Transmission Parts", "Braking System", "Suspension", "Filters", "Sensors",
    "Electrical Components", "Interior Accessories", "Exterior Accessories", "Performance Parts", "Genuine OEM Parts",
  ],

  // stock: "in" (in stock), "low" (low stock), "order" (on order, 3–7 days)
  // image: optional URL to a product photo; leave empty to use the built-in illustration.
  parts: [
    { id: "p1", name: "Oil Filter Element", oem: "06L115562B", category: "Filters", price: 450, stock: "in",
      compat: ["VW Golf", "VW Passat", "VW Tiguan", "Audi A3", "Audi A4", "Škoda Octavia"], image: "",
      details: "Genuine filter element for EA888 Gen3 engines. Includes O-ring." },
    { id: "p2", name: "Air Filter", oem: "5Q0129620D", category: "Filters", price: 650, stock: "in",
      compat: ["VW Golf", "Audi A3", "SEAT Leon", "Škoda Octavia", "CUPRA Leon"], image: "",
      details: "OEM air filter for MQB platform 1.4 / 1.5 / 2.0 TSI." },
    { id: "p3", name: "Cabin Pollen Filter (Activated Carbon)", oem: "5Q0819644A", category: "Filters", price: 520, stock: "in",
      compat: ["VW Golf", "VW Tiguan", "Audi A3", "Škoda Octavia", "SEAT Leon"], image: "",
      details: "Activated-carbon cabin filter that reduces odours and allergens." },
    { id: "p4", name: "Front Brake Pads Set", oem: "5Q0698151AA", category: "Braking System", price: 2400, stock: "in",
      compat: ["VW Golf", "Audi A3", "SEAT Leon", "Škoda Octavia"], image: "",
      details: "312 mm disc application. Includes wear indicator." },
    { id: "p5", name: "Front Brake Disc", oem: "5Q0615301F", category: "Braking System", price: 2900, stock: "low",
      compat: ["VW Golf", "VW Tiguan", "Audi A3", "Škoda Octavia"], image: "",
      details: "Vented disc 312 × 25 mm. Sold individually." },
    { id: "p6", name: "DSG Oil & Filter Kit (DQ381)", oem: "G052182A2", category: "Transmission Parts", price: 4200, stock: "in",
      compat: ["VW Golf R", "VW Tiguan", "Audi S3", "CUPRA Formentor", "VW Arteon"], image: "",
      details: "Genuine DSG fluid and filter kit for 7-speed wet-clutch gearboxes." },
    { id: "p7", name: "Spark Plug (Set of 4)", oem: "06K905601B", category: "Engine Parts", price: 1600, stock: "in",
      compat: ["VW Golf GTI", "Audi A3", "Audi A4", "Škoda Octavia RS", "CUPRA Leon"], image: "",
      details: "Iridium plugs for EA888 Gen3 2.0 TSI." },
    { id: "p8", name: "Ignition Coil", oem: "06H905110G", category: "Electrical Components", price: 1350, stock: "in",
      compat: ["VW Golf", "VW Passat", "Audi A4", "Audi Q5", "Škoda Superb"], image: "",
      details: "Updated red-top coil for 1.8 / 2.0 TSI." },
    { id: "p9", name: "Water Pump & Thermostat Housing", oem: "06L121111H", category: "Engine Parts", price: 7800, stock: "order",
      compat: ["VW Golf", "VW Tiguan", "Audi A3", "Audi Q3", "Škoda Kodiaq"], image: "",
      details: "Latest revision assembly with gasket for EA888 Gen3." },
    { id: "p10", name: "Timing Belt Kit", oem: "04E198119A", category: "Engine Parts", price: 5400, stock: "in",
      compat: ["VW Golf", "VW Polo", "SEAT Ibiza", "Škoda Fabia", "SEAT Leon"], image: "",
      details: "Belt, tensioner and idler for EA211 1.0 / 1.4 / 1.5 TSI." },
    { id: "p11", name: "Front Shock Absorber", oem: "5Q0413031GN", category: "Suspension", price: 3900, stock: "low",
      compat: ["VW Golf", "Audi A3", "SEAT Leon"], image: "",
      details: "Standard suspension, 55 mm strut. Sold individually." },
    { id: "p12", name: "Front Lower Control Arm", oem: "5Q0407151A", category: "Suspension", price: 2700, stock: "in",
      compat: ["VW Golf", "VW Tiguan", "Audi A3", "Škoda Octavia"], image: "",
      details: "Left side with bushes and ball joint." },
    { id: "p13", name: "MAP / Boost Pressure Sensor", oem: "04E906051", category: "Sensors", price: 1450, stock: "in",
      compat: ["VW Golf", "VW Polo", "SEAT Ibiza", "Škoda Octavia"], image: "",
      details: "Intake manifold pressure and temperature sensor." },
    { id: "p14", name: "ABS Wheel Speed Sensor", oem: "WHT003856B", category: "Sensors", price: 950, stock: "in",
      compat: ["VW Golf", "VW Passat", "Audi A3", "Audi A4", "Škoda Superb"], image: "",
      details: "Front or rear, fits most MQB and MLB applications." },
    { id: "p15", name: "AGM Battery 70Ah", oem: "000915105DE", category: "Electrical Components", price: 6500, stock: "in",
      compat: ["VW Golf", "VW Tiguan", "Audi A4", "Audi Q5", "Škoda Kodiaq"], image: "",
      details: "Start/Stop-ready AGM. Battery coding recommended." },
    { id: "p16", name: "Ambient Lighting Kit (30 colours)", oem: "VG-AMB30", category: "Interior Accessories", price: 4800, stock: "order",
      compat: ["VW Golf 8", "VW Tiguan", "Audi A3 8Y", "CUPRA Formentor"], image: "",
      details: "Plug-and-play door and dash strips. Coding included when fitted with us." },
    { id: "p17", name: "Aluminium Paddle Shifter Extensions", oem: "VG-PAD-AL", category: "Interior Accessories", price: 1500, stock: "in",
      compat: ["VW Golf", "VW Arteon", "Audi A3", "CUPRA Leon", "Škoda Octavia RS"], image: "",
      details: "CNC-machined, clip-on. Black anodised." },
    { id: "p18", name: "Gloss Black Mirror Caps", oem: "VG-MIR-GB", category: "Exterior Accessories", price: 2200, stock: "in",
      compat: ["VW Golf 7", "VW Golf 8", "VW Tiguan"], image: "",
      details: "Direct replacement caps, pair. Works with side assist." },
    { id: "p19", name: "Dynamic Rear Indicators", oem: "VG-DYN-LED", category: "Exterior Accessories", price: 3200, stock: "low",
      compat: ["VW Golf 7.5", "Audi A3 8V"], image: "",
      details: "Sequential LED tail light upgrade. Coding included when fitted with us." },
    { id: "p20", name: "Performance Intake Kit", oem: "VG-INT-EA888", category: "Performance Parts", price: 11500, stock: "order",
      compat: ["VW Golf GTI", "VW Golf R", "Audi S3", "CUPRA Leon", "CUPRA Formentor"], image: "",
      details: "Closed carbon airbox with high-flow filter for EA888 Evo4." },
    { id: "p21", name: "Uprated Intercooler", oem: "VG-IC-MQB", category: "Performance Parts", price: 18500, stock: "order",
      compat: ["VW Golf GTI", "VW Golf R", "Audi S3", "CUPRA Leon"], image: "",
      details: "Larger core for consistent intake temperatures on Stage 2." },
    { id: "p22", name: "Haldex Oil & Filter Kit", oem: "G060175A2", category: "Genuine OEM Parts", price: 2600, stock: "in",
      compat: ["VW Golf R", "VW Tiguan 4Motion", "Audi S3", "Audi Q3", "CUPRA Formentor"], image: "",
      details: "Genuine Gen5 Haldex service kit." },
    { id: "p23", name: "Engine Oil 5W-30 (VW 504/507), 5L", oem: "G052195M4", category: "Genuine OEM Parts", price: 2500, stock: "in",
      compat: ["All VW Group petrol & diesel engines with LongLife service"], image: "",
      details: "Genuine VW LongLife III oil." },
    { id: "p24", name: "Clutch Pack Seal Kit (DQ250)", oem: "02E398029B", category: "Transmission Parts", price: 3600, stock: "order",
      compat: ["VW Golf GTI", "VW Passat", "Audi A3", "Škoda Superb"], image: "",
      details: "Seal and gasket kit for DQ250 6-speed DSG overhaul." },
  ],

  /* ---------- Homepage content ----------
     SAMPLE REVIEWS — placeholders only. Replace them with real customer
     reviews (with permission) before publishing, or set reviews: [] to
     hide the section. Set reviewsAreSamples to false once they're real. */
  reviewsAreSamples: true,
  reviews: [
    { name: "Karim A.", car: "VW Golf 8 GTI", stars: 5,
      text: "CarPlay, lap timer and the needle sweep in under an hour. Clear pricing and they explained every change." },
    { name: "Nour H.", car: "Audi A4 B9", stars: 5,
      text: "DSG service and a full diagnostic. They found a sensor fault two other garages missed." },
    { name: "Omar S.", car: "CUPRA Formentor VZ", stars: 5,
      text: "Ordered genuine Haldex parts through WhatsApp and booked the fitting in the same chat. Super smooth." },
  ],
};

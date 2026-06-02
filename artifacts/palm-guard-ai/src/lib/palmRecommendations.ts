type StatusInfo = {
  recommendations: string[];
  treatmentSteps: string[];
  urgencyLevel: number;
};

export const STATUS_INFO: Record<string, StatusInfo> = {
  Healthy: {
    urgencyLevel: 1,
    recommendations: [
      "Continue regular irrigation schedule",
      "Maintain current fertilization program",
      "Monitor monthly for early signs of stress"
    ],
    treatmentSteps: [
      "Perform routine inspection every 30 days",
      "Keep irrigation system clean and calibrated"
    ]
  },
  Sensor_Fault: {
    urgencyLevel: 4,
    recommendations: [
      "Check all sensors for damage or disconnection",
      "Recalibrate sensors before next reading",
      "Use manual measurements as backup"
    ],
    treatmentSteps: [
      "Inspect sensor wiring and connections",
      "Replace faulty sensors immediately",
      "Cross-check readings with manual tools"
    ]
  },
  Leaching_Stress: {
    urgencyLevel: 3,
    recommendations: [
      "Reduce irrigation frequency to prevent nutrient loss",
      "Add organic matter to improve soil retention",
      "Test soil nutrients and adjust fertilization"
    ],
    treatmentSteps: [
      "Reduce water volume per irrigation cycle by 20%",
      "Apply slow-release fertilizer to restore nutrients",
      "Monitor soil EC levels weekly"
    ]
  },
  Alkaline_Shock: {
    urgencyLevel: 3,
    recommendations: [
      "Adjust irrigation water pH to 6.5–7.0",
      "Apply acidifying agents to reduce soil pH",
      "Avoid alkaline fertilizers temporarily"
    ],
    treatmentSteps: [
      "Test water and soil pH immediately",
      "Apply sulfur or acidic amendments to soil",
      "Flush root zone with pH-corrected water"
    ]
  },
  Mechanical_Stress: {
    urgencyLevel: 3,
    recommendations: [
      "Inspect palm for physical damage or wounds",
      "Protect trunk from equipment contact",
      "Apply wound sealant to damaged areas"
    ],
    treatmentSteps: [
      "Remove any foreign objects near the trunk",
      "Apply copper-based wound treatment",
      "Fence off area to prevent further damage"
    ]
  },
  Fertilizer_Burn: {
    urgencyLevel: 3,
    recommendations: [
      "Stop all fertilization immediately",
      "Flush root zone with clean water",
      "Test soil EC and adjust accordingly"
    ],
    treatmentSteps: [
      "Irrigate heavily for 3 days to leach excess salts",
      "Test soil EC after flushing",
      "Resume fertilization at 50% rate after recovery"
    ]
  },
  Critical_Multi_Stress: {
    urgencyLevel: 5,
    recommendations: [
      "Immediate intervention required",
      "Consult an agronomist as soon as possible",
      "Reduce all environmental stressors simultaneously"
    ],
    treatmentSteps: [
      "Assess all stress factors: water, soil, pests",
      "Apply emergency irrigation and nutrition program",
      "Monitor daily until condition stabilizes"
    ]
  },
  Maintenance_Issue: {
    urgencyLevel: 3,
    recommendations: [
      "Schedule immediate maintenance inspection",
      "Check irrigation system for blockages or leaks",
      "Review fertilization and pruning schedules"
    ],
    treatmentSteps: [
      "Inspect all irrigation lines and emitters",
      "Prune dead or diseased fronds",
      "Update maintenance log and set reminders"
    ]
  },
  Partial_Clogging: {
    urgencyLevel: 3,
    recommendations: [
      "Flush irrigation lines immediately",
      "Check and clean all emitters and filters",
      "Increase filtration maintenance frequency"
    ],
    treatmentSteps: [
      "Backflush irrigation system",
      "Replace clogged emitters",
      "Install finer filtration if needed"
    ]
  },
  High_Alkalinity: {
    urgencyLevel: 3,
    recommendations: [
      "Acidify irrigation water before application",
      "Apply gypsum to improve soil structure",
      "Monitor pH weekly"
    ],
    treatmentSteps: [
      "Test water alkalinity and adjust with acid injection",
      "Apply elemental sulfur to root zone",
      "Re-test soil pH after 2 weeks"
    ]
  },
  Nutrient_Deficiency: {
    urgencyLevel: 3,
    recommendations: [
      "Perform full soil and leaf nutrient analysis",
      "Apply balanced NPK fertilizer",
      "Check soil pH to ensure nutrient availability"
    ],
    treatmentSteps: [
      "Apply foliar micronutrient spray immediately",
      "Adjust soil pH to 6.5–7.0 for optimal uptake",
      "Begin targeted fertilization program"
    ]
  },
  Heat_Stress: {
    urgencyLevel: 3,
    recommendations: [
      "Increase irrigation frequency during peak heat",
      "Apply reflective mulch around base",
      "Avoid any pruning during heat waves"
    ],
    treatmentSteps: [
      "Irrigate in early morning and late evening",
      "Apply 10cm layer of mulch around trunk base",
      "Monitor canopy temperature daily"
    ]
  },
  Root_Suffocation: {
    urgencyLevel: 4,
    recommendations: [
      "Reduce irrigation immediately to improve aeration",
      "Aerate soil around root zone",
      "Avoid compaction near the trunk"
    ],
    treatmentSteps: [
      "Stop irrigation for 5–7 days",
      "Core aerate soil in root zone area",
      "Add organic matter to improve drainage"
    ]
  },
  Salinity_Stress: {
    urgencyLevel: 3,
    recommendations: [
      "Flush soil with low-salinity water",
      "Use drip irrigation to minimize salt buildup",
      "Test water source for salinity levels"
    ],
    treatmentSteps: [
      "Apply heavy irrigation to leach salts below root zone",
      "Switch to low-EC water source if possible",
      "Monitor soil EC weekly until normal"
    ]
  },
  Acute_Drought: {
    urgencyLevel: 4,
    recommendations: [
      "Increase irrigation immediately",
      "Apply thick mulch layer to conserve moisture",
      "Check for irrigation system failures"
    ],
    treatmentSteps: [
      "Double irrigation frequency for 2 weeks",
      "Apply anti-transpirant spray to fronds",
      "Repair any irrigation leaks immediately"
    ]
  },
  Chronic_Drought: {
    urgencyLevel: 4,
    recommendations: [
      "Review and upgrade irrigation system capacity",
      "Install soil moisture sensors",
      "Apply deep irrigation weekly"
    ],
    treatmentSteps: [
      "Conduct full irrigation audit",
      "Increase emitter output or add more emitters",
      "Apply deep root watering every 7 days"
    ]
  },
};

export const getStatusInfo = (status: string): StatusInfo => {
  return STATUS_INFO[status] ?? {
    urgencyLevel: 2,
    recommendations: ["Consult an agronomist for detailed assessment"],
    treatmentSteps: ["Monitor the palm closely and record observations"]
  };
};
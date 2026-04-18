import { NextResponse } from 'next/server';

// Simulates an LLM/RAG pipeline converting free-text queries into structured pathways
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQuery = searchParams.get('query') || '';
  
  const query = rawQuery.toLowerCase();

  // Intelligent Entity Extraction (Simulating LLM extraction)
  const ageMatch = rawQuery.match(/(\d+)\s*(?:yo|y\/o|yr|years|year)/i);
  const cityMatch = rawQuery.match(/in\s+([A-Z][a-z]+)/) || rawQuery.match(/(Nagpur|Mumbai|Delhi|Pune|Bangalore|Hyderabad|Chennai|Kolkata)/i);
  const nameMatch = rawQuery.match(/for\s+([A-Z][a-z]+)/i);

  const patientDetails = {
    name: nameMatch ? nameMatch[1] : "Priya", // Default if not found
    age: ageMatch ? ageMatch[1] : "Unknown",
    city: cityMatch ? (Array.isArray(cityMatch) ? cityMatch[1] : (cityMatch ? cityMatch[0] : "Nagpur")) : "Nagpur",
    condition: "" // Will be set below
  };

  // Basic mock decision tree
  let result: any = {
    originalQuery: rawQuery,
    translatedProcedure: "Coronary Angioplasty",
    clinicalCategory: "Cardiology",
    patientDetails: { ...patientDetails, condition: "Coronary Artery Disease" },
    icd10: "I25.10",
    estimatedTotalRange: "₹1.24L - ₹1.90L",
    baseConfidenceScore: "91%",
    notes: [
      "Our AI accurately estimates this cost based on your insurer network and location.",
      "Requires hospitalization (typically 3-4 days).",
      "Notice: Pre-existing conditions may limit cashless claim approvals immediately."
    ],
    lineItems: [
      { label: "Surgeon fee", range: "₹35,000 - ₹50,000", icon: "healing" },
      { label: "Hospital stay", range: "₹20,000 - ₹42,000", icon: "bed" },
      { label: "Stent & Consumables", range: "₹28,000 - ₹55,000", icon: "monitor_heart" },
      { label: "ICU charges", range: "₹10,000 - ₹28,000", icon: "emergency" },
      { label: "Pharmacy & Diagnostics", range: "₹9,000 - ₹18,000", icon: "medication" }
    ]
  };

  if (query.includes('knee') || query.includes('ortho') || query.includes('joint')) {
    result = {
      ...result,
      translatedProcedure: "Total Knee Replacement",
      clinicalCategory: "Orthopedics",
      patientDetails: { ...patientDetails, condition: "Orthopedics / Knee Replacement" },
      icd10: "Z96.65",
      estimatedTotalRange: "₹1.80L - ₹2.50L",
      baseConfidenceScore: "87%",
      notes: [
        "Analyzed against 230 local procedures in the last 6 months.",
        "Implant cost is the highest variance factor.",
        "Extensive post-op physiotherapy may not be fully covered by standard packages."
      ],
      lineItems: [
        { label: "Surgeon fee", range: "₹45,000 - ₹60,000", icon: "healing" },
        { label: "Implant cost", range: "₹70,000 - ₹1,10,000", icon: "settings_accessibility" },
        { label: "Hospital stay", range: "₹30,000 - ₹45,000", icon: "bed" },
        { label: "OT Charges", range: "₹15,000 - ₹25,000", icon: "emergency" },
        { label: "Meds & Physiotherapy", range: "₹10,000 - ₹20,000", icon: "medication" }
      ]
    };
  } else if (query.includes('maternity') || query.includes('birth') || query.includes('pregnancy')) {
     result = {
      ...result,
      translatedProcedure: "Maternity (C-Section / Normal)",
      clinicalCategory: "Maternity",
      patientDetails: { ...patientDetails, condition: "Maternity / Delivery" },
      icd10: "O82.9",
      estimatedTotalRange: "₹65,000 - ₹1.20L",
      baseConfidenceScore: "95%",
      notes: [
        "Maternity coverage often has a 9-24 month waiting period under standard retail policies.",
        "Room choice significantly shifts the total base cost.",
        "Includes standard neo-natal pediatrician visits."
      ],
      lineItems: [
        { label: "Obstetrician fee", range: "₹25,000 - ₹40,000", icon: "pregnant_woman" },
        { label: "Hospital stay (3 Days)", range: "₹15,000 - ₹40,000", icon: "bed" },
        { label: "OT & Anesthesia", range: "₹10,000 - ₹22,000", icon: "emergency" },
        { label: "NICU Contingency", range: "₹10,000 - ₹15,000", icon: "child_care" },
        { label: "Consumables & Meds", range: "₹5,000 - ₹8,000", icon: "medication" }
      ]
    };
  }

  // Artificial delay to simulate heavy RAG/LLM backend processing logic
  await new Promise(resolve => setTimeout(resolve, 800));

  return NextResponse.json(result);
}

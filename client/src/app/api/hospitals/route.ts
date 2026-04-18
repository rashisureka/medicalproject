import { NextResponse } from 'next/server';

// Simulates a Vector Search Database pulling ranked provider outputs based on procedure criteria
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || 'Cardiology';

  // Master mocked dataset index
  const dbIndex = {
    'Cardiology': [
      { name: "Apollo Nagpur", rating: 4.5, distance: "3.2 km", reviews: "1.2K+", cashless: true, time: "20-25 mins", cost: "Treatment Starts from ₹1.35L", image: "/images/hospital_building.png" },
      { name: "Wockhardt Hospital", rating: 4.3, distance: "5.1 km", reviews: "850+", cashless: true, time: "30-35 mins", cost: "Treatment Starts from ₹1.20L", image: "/images/hospital_room.png" },
      { name: "SevenStar Hospital", rating: 4.2, distance: "6.4 km", reviews: "400+", cashless: false, time: "40-45 mins", cost: "Treatment Starts from ₹1.08L", image: "/images/hospital_building.png" },
    ],
    'Orthopedics': [
      { name: "Sancheti Hospital", rating: 4.7, distance: "2.1 km", reviews: "2.5K+", cashless: true, time: "10-15 mins", cost: "Treatment Starts from ₹1.80L", image: "/images/hospital_room.png" },
      { name: "Kingsway Hospitals", rating: 4.4, distance: "4.8 km", reviews: "920+", cashless: true, time: "25-30 mins", cost: "Treatment Starts from ₹1.65L", image: "/images/hospital_building.png" },
      { name: "Care Hospital", rating: 4.1, distance: "7.0 km", reviews: "310+", cashless: true, time: "35-40 mins", cost: "Treatment Starts from ₹1.50L", image: "/images/hospital_room.png" },
      { name: "Orange City Hospital", rating: 4.0, distance: "8.5 km", reviews: "600+", cashless: false, time: "45 mins", cost: "Treatment Starts from ₹1.40L", image: "/images/hospital_building.png" },
    ],
    'Maternity': [
      { name: "Cloudnine Hospital", rating: 4.8, distance: "4.0 km", reviews: "3K+", cashless: true, time: "20 mins", cost: "Treatment Starts from ₹80,000", image: "/images/hospital_room.png" },
      { name: "Mata Chanan Devi", rating: 4.3, distance: "6.5 km", reviews: "1.1K+", cashless: true, time: "35 mins", cost: "Treatment Starts from ₹60,000", image: "/images/hospital_building.png" },
    ]
  };

  const results = dbIndex[category as keyof typeof dbIndex] || dbIndex['Cardiology'];

  // Add a slight delay to simulate database vector indexing/retrieval execution
  await new Promise(resolve => setTimeout(resolve, 600));

  return NextResponse.json({
    count: results.length,
    hospitals: results
  });
}

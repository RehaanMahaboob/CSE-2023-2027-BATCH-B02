export type MandiPrice = {
  crop: "Groundnut" | "Tomato" | "Cotton" | "Chilli" | "Onion";
  mandi: "Anantapur" | "Kurnool" | "Guntur" | "Hyderabad";
  pricePerQuintal: number;
  changePercent: number;
  trend7Days: number[];
};

export const mandiPrices: MandiPrice[] = [
  { crop: "Groundnut", mandi: "Anantapur", pricePerQuintal: 6420, changePercent: 1.8, trend7Days: [6180, 6250, 6210, 6300, 6340, 6380, 6420] },
  { crop: "Groundnut", mandi: "Kurnool", pricePerQuintal: 6280, changePercent: 0.9, trend7Days: [6200, 6150, 6190, 6220, 6240, 6260, 6280] },
  { crop: "Tomato", mandi: "Anantapur", pricePerQuintal: 1850, changePercent: -4.2, trend7Days: [2240, 2180, 2100, 2040, 1980, 1930, 1850] },
  { crop: "Tomato", mandi: "Kurnool", pricePerQuintal: 2100, changePercent: 2.4, trend7Days: [1940, 1980, 2010, 1990, 2040, 2050, 2100] },
  { crop: "Cotton", mandi: "Guntur", pricePerQuintal: 7120, changePercent: 0.7, trend7Days: [7040, 7060, 7000, 7080, 7090, 7070, 7120] },
  { crop: "Cotton", mandi: "Hyderabad", pricePerQuintal: 7250, changePercent: 1.1, trend7Days: [7130, 7180, 7160, 7190, 7210, 7220, 7250] },
  { crop: "Chilli", mandi: "Guntur", pricePerQuintal: 18400, changePercent: 3.6, trend7Days: [17100, 17400, 17650, 17800, 18000, 18100, 18400] },
  { crop: "Chilli", mandi: "Kurnool", pricePerQuintal: 17650, changePercent: -0.8, trend7Days: [17900, 17800, 17750, 17900, 17800, 17800, 17650] },
  { crop: "Onion", mandi: "Kurnool", pricePerQuintal: 2380, changePercent: 1.3, trend7Days: [2260, 2290, 2310, 2300, 2340, 2350, 2380] },
  { crop: "Onion", mandi: "Hyderabad", pricePerQuintal: 2520, changePercent: 2.0, trend7Days: [2400, 2430, 2450, 2440, 2480, 2500, 2520] },
];

export const anantapurWeather = { location: "Anantapur", temperatureC: 31, condition: "Sunny", humidityPercent: 42, windKmh: 12 } as const;

export type CropListing = { id: string; crop: string; variety: string; quantityQuintals: number; pricePerQuintal: number; location: string; seller: string };
export const cropListings: CropListing[] = [
  { id: "ap-001", crop: "Groundnut", variety: "TMV-2, well dried", quantityQuintals: 24, pricePerQuintal: 6500, location: "Uravakonda, Anantapur", seller: "Ravi Kumar" },
  { id: "ap-002", crop: "Chilli", variety: "Teja Sannam, sun dried", quantityQuintals: 8, pricePerQuintal: 18600, location: "Guntur Rural, Guntur", seller: "Lakshmi Devi" },
  { id: "ap-003", crop: "Cotton", variety: "Bunny, clean kapas", quantityQuintals: 35, pricePerQuintal: 7180, location: "Adoni, Kurnool", seller: "Venkatesh Reddy" },
  { id: "ap-004", crop: "Tomato", variety: "Local, sorted crates", quantityQuintals: 12, pricePerQuintal: 1950, location: "Tadipatri, Anantapur", seller: "S. Narayana" },
];

export type BuyerOffer = { listingId: string; buyerName: string; offeredPricePerQuintal: number; pickupNote: string; phone: string };
export const buyerOffers: BuyerOffer[] = [
  { listingId: "ap-001", buyerName: "Sri Lakshmi Foods", offeredPricePerQuintal: 6580, pickupNote: "Pickup available from Uravakonda this week", phone: "+919000000101" },
  { listingId: "ap-003", buyerName: "Deccan Cotton Traders", offeredPricePerQuintal: 7220, pickupNote: "Pickup at Adoni yard; transport arranged", phone: "+919000000202" },
];

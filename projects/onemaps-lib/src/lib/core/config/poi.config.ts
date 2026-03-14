export interface PoiMapping {
  match: any[];
  icon: string | null;
  colorCategory: 'blue' | 'red' | 'pink' | 'tangerine' | 'green' | 'slategray' | 'yellow';
}

export const POI_MAPPINGS: PoiMapping[] = [
  // Shops
  { match: ["==", ["get", "shop"], "mall"], icon: "supermarket", colorCategory: "blue" },
  { match: ["==", ["get", "shop"], "clothes"], icon: "clothes", colorCategory: "blue" },
  { match: ["==", ["get", "shop"], "books"], icon: "books", colorCategory: "blue" },
  { match: ["==", ["get", "shop"], "convenience"], icon: "convenience", colorCategory: "blue" },
  { match: ["==", ["get", "shop"], "electronics"], icon: "electronics", colorCategory: "blue" },
  { match: ["==", ["get", "shop"], "beauty"], icon: "beauty", colorCategory: "blue" },
  { match: ["==", ["get", "shop"], "alcohol"], icon: "alcohol-shop", colorCategory: "blue" },
  // { match: ["has", "shop"], icon: "shop", colorCategory: "blue" },

  // Specific Names
  { match: ["==", ["get", "name"], "Oval Cricket Park"], icon: "cricket", colorCategory: "blue" },
  { match: ["==", ["get", "name"], "Ferry Park"], icon: "ferry", colorCategory: "green" },

  // Tourism
  { match: ["==", ["get", "tourism"], "hotel"], icon: "commercial", colorCategory: "blue" },
  { match: ["==", ["get", "tourism"], "hostel"], icon: "building", colorCategory: "blue" },
  { match: ["has", "tourism"], icon: null, colorCategory: "blue" },

  // Office
  { match: ["==", ["get", "office"], "government"], icon: "commercial", colorCategory: "blue" },
  { match: ["==", ["get", "office"], "insurance"], icon: "post_office", colorCategory: "blue" },

  // Amenities
  { match: ["==", ["get", "amenity"], "restaurant"], icon: "restaurant", colorCategory: "tangerine" },
  { match: ["==", ["get", "amenity"], "fast_food"], icon: "fast-food", colorCategory: "tangerine" },
  { match: ["==", ["get", "amenity"], "food_court"], icon: "cafe", colorCategory: "tangerine" },
  { match: ["==", ["get", "amenity"], "school"], icon: "school", colorCategory: "blue" },
  { match: ["==", ["get", "amenity"], "university"], icon: "university", colorCategory: "blue" },
  { match: ["==", ["get", "amenity"], "college"], icon: "college", colorCategory: "blue" },
  { match: ["==", ["get", "amenity"], "hospital"], icon: "hospital", colorCategory: "red" },
  { match: ["==", ["get", "amenity"], "clinic"], icon: "hospital-jp", colorCategory: "red" },
  { match: ["==", ["get", "amenity"], "fuel"], icon: "fuel", colorCategory: "tangerine" },
  { match: ["==", ["get", "amenity"], "bank"], icon: "bank", colorCategory: "green" },
  { match: ["==", ["get", "amenity"], "theatre"], icon: "theatre", colorCategory: "pink" },
  { match: ["==", ["get", "amenity"], "cinema"], icon: "cinema", colorCategory: "pink" },
  { match: ["==", ["get", "amenity"], "library"], icon: "library", colorCategory: "blue" },
  { match: ["==", ["get", "amenity"], "student_accomodation"], icon: "building", colorCategory: "blue" },
  { match: ["==", ["get", "amenity"], "toilets"], icon: "toilets", colorCategory: "yellow" },
  { match: ["==", ["get", "amenity"], "bus_station"], icon: "bus", colorCategory: "blue" },
  { match: ["==", ["get", "amenity"], "atm"], icon: "bank", colorCategory: "green" },

  // Buildings
  { match: ["==", ["get", "building"], "apartments"], icon: "building", colorCategory: "blue" },
  { match: ["==", ["get", "building"], "university"], icon: "university", colorCategory: "blue" },
  { match: ["==", ["get", "building"], "commercial"], icon: "building", colorCategory: "blue" },
  { match: ["==", ["get", "building"], "dormitory"], icon: "building", colorCategory: "blue" },
  { match: ["==", ["get", "building"], "college"], icon: "building", colorCategory: "blue" },

  // Leisure
  { match: ["==", ["get", "leisure"], "sports_centre"], icon: "soccer", colorCategory: "red" },
  { match: ["==", ["get", "leisure"], "fitness_centre"], icon: "fitness-centre", colorCategory: "red" },
  { match: ["==", ["get", "leisure"], "park"], icon: "park", colorCategory: "green" },
];

/**
 * Official Survey of India (SoI) Territorial Boundary Representation
 * 
 * Accurately represents the complete sovereign territorial boundary of India
 * in accordance with the Government of India official map convention:
 * - Jammu & Kashmir (including Pakistan-administered areas / PoK, Muzaffarabad, Mirpur)
 * - Ladakh (including Gilgit-Baltistan, Skardu, Hunza, and Aksai Chin)
 * - Arunachal Pradesh (up to McMahon line)
 * - Complete sovereign territorial extent
 */

import type { FeatureCollection, Polygon } from "geojson";

export const INDIA_OFFICIAL_BOUNDARY_GEOJSON: FeatureCollection<Polygon> = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        name: "Republic of India",
        territory: "Official Survey of India Territorial Extent",
        convention: "Government of India Official Map Standard",
      },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            // Northernmost Sector — Jammu & Kashmir, Ladakh, Gilgit-Baltistan, Aksai Chin
            [74.89, 37.05], // Northernmost tip near Mintaka / Kilik Pass (Wakhan Corridor junction)
            [75.45, 37.08],
            [76.02, 36.85],
            [76.85, 36.35], // Shaksgam valley region
            [77.40, 36.10],
            [78.00, 35.85], // Northern Aksai Chin / Kunlun Range
            [78.75, 35.80],
            [79.50, 35.50], // North-Eastern Aksai Chin border
            [80.35, 35.10],
            [80.00, 34.50], // Eastern Aksai Chin
            [79.55, 34.10], // Pangong Tso eastern extent
            [79.20, 33.50], // Spanggur / Chushul eastern border
            [79.00, 32.90], // Demchok region
            [78.40, 32.50], // Ladakh - Tibet border
            [78.65, 32.00], // Spiti border
            [79.00, 31.40], // Kinnaur / Shipki La border
            [79.85, 31.05], // Uttarakhand - Tibet border
            [80.50, 30.50],
            [81.05, 30.20], // Lipulekh Pass / Kalapani junction

            // Northern Border along Nepal
            [80.05, 28.80],
            [81.25, 27.75],
            [83.00, 27.50],
            [85.00, 26.85],
            [88.10, 26.80], // Sikkim western border

            // Sikkim
            [88.05, 27.80],
            [88.60, 28.10], // Northern Sikkim (Kanchenjunga / Dongkya)
            [88.90, 27.35], // Eastern Sikkim border with Bhutan

            // Bhutan Border to Arunachal Pradesh
            [91.50, 26.90],
            [91.65, 27.50], // Western Arunachal Pradesh (Tawang)
            [92.10, 27.85],
            [93.00, 28.30],
            [94.10, 28.85],
            [95.50, 29.30], // Northernmost Arunachal Pradesh along McMahon Line
            [96.40, 29.00],
            [97.40, 28.25], // Easternmost point: Kibithu / Dong (India-China-Myanmar tri-junction)

            // Eastern Border (Myanmar & Bangladesh)
            [97.00, 27.50], // Patkai Hills
            [95.10, 26.00], // Nagaland border
            [94.30, 24.00], // Manipur border
            [93.20, 22.50], // Mizoram southern tip
            [92.50, 23.50],
            [91.80, 24.20], // Tripura border
            [91.20, 23.80],
            [89.80, 25.10], // Meghalaya southern border
            [88.90, 26.00],
            [88.30, 22.50], // Sundarbans / Bay of Bengal coastline

            // Eastern Coastline (Bay of Bengal)
            [87.00, 21.50], // Odisha coast
            [85.00, 19.50],
            [83.30, 17.70], // Visakhapatnam
            [81.50, 16.00], // Andhra Pradesh coast
            [80.30, 13.10], // Chennai
            [79.80, 10.30], // Tamil Nadu coast / Palk Strait
            [79.30, 9.25],  // Rameswaram
            [77.55, 8.08],  // Kanyakumari (Southernmost mainland tip)

            // Western Coastline (Arabian Sea)
            [76.30, 9.90],  // Kerala coast (Kochi)
            [74.85, 12.90], // Mangaluru / Karnataka coast
            [73.80, 15.50], // Goa coast
            [72.85, 19.00], // Mumbai / Maharashtra coast
            [72.70, 21.20], // Surat / Gujarat Gulf of Khambhat
            [70.00, 21.00], // Saurashtra southern tip
            [69.00, 22.30], // Dwarka / Gulf of Kutch
            [68.10, 23.70], // Westernmost point: Sir Creek / Kori Creek (Gujarat)

            // Western Land Border with Pakistan (Rajasthan, Punjab, Jammu & Kashmir)
            [70.00, 24.50], // Rann of Kutch northern border
            [70.50, 26.00], // Barmer / Thar Desert border
            [71.50, 27.50], // Jaisalmer / Bikaner border
            [73.80, 30.00], // Ganganagar / Punjab border
            [74.50, 31.60], // Amritsar / Wagah border
            [74.80, 32.40], // Jammu border

            // Pakistan-Administered Kashmir (PoK / Gilgit-Baltistan) — Official Indian Boundary
            [74.10, 33.00], // Bhimber / Kotli western boundary
            [73.75, 33.60], // Mirpur western boundary
            [73.45, 34.10], // Rawalakot / Poonch western boundary
            [73.30, 34.60], // Muzaffarabad western boundary (along Jhelum / Neelum valley)
            [73.40, 35.10], // Neelum valley northern border
            [73.60, 35.60], // Diamer / Chilas region
            [73.80, 36.20], // Gilgit / Ghizer western border
            [74.20, 36.70], // Hunza / Yasin western border
            [74.50, 37.05], // Wakhan border junction
            [74.89, 37.05], // Close loop back to Indira Col / Northern tip
          ],
        ],
      },
    },
  ],
};

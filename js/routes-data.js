/**
 * RoutesDB - Global database of Brazilian city routes
 * Contains popular routes between major Brazilian cities with distances
 * Provides methods to query cities and find distances between them
 */

const RoutesDB = {
  /**
   * Array of route objects
   * Each route contains:
   * - origin: string (city name with state, e.g., "São Paulo, SP")
   * - destination: string (city name with state)
   * - distanceKm: number (distance in kilometers)
   */
  routes: [
    // Southeast Region
    { origin: "São Paulo, SP", destination: "Rio de Janeiro, RJ", distanceKm: 430 },
    { origin: "São Paulo, SP", destination: "Campinas, SP", distanceKm: 95 },
    { origin: "São Paulo, SP", destination: "Santos, SP", distanceKm: 71 },
    { origin: "São Paulo, SP", destination: "Sorocaba, SP", distanceKm: 104 },
    { origin: "Rio de Janeiro, RJ", destination: "Niterói, RJ", distanceKm: 13 },
    { origin: "Rio de Janeiro, RJ", destination: "Duque de Caxias, RJ", distanceKm: 37 },
    { origin: "Rio de Janeiro, RJ", destination: "Angra dos Reis, RJ", distanceKm: 165 },
    { origin: "São Paulo, SP", destination: "Sorocaba, SP", distanceKm: 104 },
    { origin: "Campinas, SP", destination: "Ribeirão Preto, SP", distanceKm: 280 },
    { origin: "São Paulo, SP", destination: "Ribeirão Preto, SP", distanceKm: 313 },

    // Center-West Region
    { origin: "São Paulo, SP", destination: "Brasília, DF", distanceKm: 1015 },
    { origin: "Rio de Janeiro, RJ", destination: "Brasília, DF", distanceKm: 1148 },
    { origin: "Brasília, DF", destination: "Goiânia, GO", distanceKm: 209 },
    { origin: "Brasília, DF", destination: "Cuiabá, MT", distanceKm: 912 },
    { origin: "Cuiabá, MT", destination: "Goiânia, GO", distanceKm: 939 },

    // Minas Gerais
    { origin: "Belo Horizonte, MG", destination: "Ouro Preto, MG", distanceKm: 100 },
    { origin: "Belo Horizonte, MG", destination: "Brumadinho, MG", distanceKm: 60 },
    { origin: "Belo Horizonte, MG", destination: "Montes Claros, MG", distanceKm: 424 },
    { origin: "São Paulo, SP", destination: "Belo Horizonte, MG", distanceKm: 586 },
    { origin: "Rio de Janeiro, RJ", destination: "Belo Horizonte, MG", distanceKm: 434 },

    // Northeast Region
    { origin: "Salvador, BA", destination: "Feira de Santana, BA", distanceKm: 109 },
    { origin: "Salvador, BA", destination: "Camaçari, BA", distanceKm: 40 },
    { origin: "Recife, PE", destination: "Olinda, PE", distanceKm: 8 },
    { origin: "Recife, PE", destination: "Jaboatão dos Guararapes, PE", distanceKm: 16 },
    { origin: "Fortaleza, CE", destination: "Maracanaú, CE", distanceKm: 35 },
    { origin: "Salvador, BA", destination: "Recife, PE", distanceKm: 804 },
    { origin: "Recife, PE", destination: "Fortaleza, CE", distanceKm: 767 },
    { origin: "São Luís, MA", destination: "Imperatriz, MA", distanceKm: 629 },

    // North Region
    { origin: "Manaus, AM", destination: "Itacoatiara, AM", distanceKm: 176 },
    { origin: "Belém, PA", destination: "Ananindeua, PA", distanceKm: 28 },
    { origin: "Manaus, AM", destination: "Belém, PA", distanceKm: 1625 },
    { origin: "Palmas, TO", destination: "Porto Nacional, TO", distanceKm: 54 },

    // South Region
    { origin: "Curitiba, PR", destination: "Ponta Grossa, PR", distanceKm: 114 },
    { origin: "Curitiba, PR", destination: "Cascavel, PR", distanceKm: 585 },
    { origin: "São Paulo, SP", destination: "Curitiba, PR", distanceKm: 408 },
    { origin: "Curitiba, PR", destination: "Londrina, PR", distanceKm: 363 },
    { origin: "Porto Alegre, RS", destination: "Caxias do Sul, RS", distanceKm: 131 },
    { origin: "Porto Alegre, RS", destination: "Pelotas, RS", distanceKm: 273 },
    { origin: "Florianópolis, SC", destination: "Blumenau, SC", distanceKm: 280 },
    { origin: "Joinville, SC", destination: "Blumenau, SC", distanceKm: 142 },
    { origin: "Curitiba, PR", destination: "Porto Alegre, RS", distanceKm: 716 },
    { origin: "Curitiba, PR", destination: "Florianópolis, SC", distanceKm: 472 },
  ],

  /**
   * Get all unique cities from the routes database
   * @returns {Array<string>} Sorted array of unique city names
   */
  getAllCities() {
    const cities = new Set();

    // Extract all cities from both origin and destination
    this.routes.forEach((route) => {
      cities.add(route.origin);
      cities.add(route.destination);
    });

    // Convert to array, sort alphabetically and return
    return Array.from(cities).sort();
  },

  /**
   * Find the distance between two cities
   * Searches in both directions and normalizes input for case-insensitive comparison
   * @param {string} origin - Origin city name (with or without state)
   * @param {string} destination - Destination city name (with or without state)
   * @returns {number|null} Distance in kilometers if found, null otherwise
   */
  findDistance(origin, destination) {
    // Normalize input: trim whitespace and convert to lowercase
    const normalizedOrigin = origin.trim().toLowerCase();
    const normalizedDestination = destination.trim().toLowerCase();

    // Search for the route in both directions
    for (const route of this.routes) {
      const routeOrigin = route.origin.toLowerCase();
      const routeDestination = route.destination.toLowerCase();

      // Check forward direction
      if (
        routeOrigin === normalizedOrigin &&
        routeDestination === normalizedDestination
      ) {
        return route.distanceKm;
      }

      // Check reverse direction
      if (
        routeOrigin === normalizedDestination &&
        routeDestination === normalizedOrigin
      ) {
        return route.distanceKm;
      }
    }

    // Route not found
    return null;
  },
};

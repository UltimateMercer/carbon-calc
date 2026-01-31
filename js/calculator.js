/**
 * Calculator - Global object for CO2 emissions calculations
 * Handles emission calculations, comparisons, carbon credits, and pricing
 */

const Calculator = {
  /**
   * Calculate CO2 emission for a single transport mode
   * @param {number} distanceKm - Distance in kilometers
   * @param {string} transportMode - Transport mode key (bicycle, car, bus, truck)
   * @returns {number} CO2 emission in kg, rounded to 2 decimal places
   */
  calculateEmission(distanceKm, transportMode) {
    // Validate inputs
    if (!distanceKm || distanceKm <= 0) {
      console.error("Distance must be greater than 0");
      return 0;
    }

    if (!transportMode || typeof transportMode !== "string") {
      console.error("Invalid transport mode");
      return 0;
    }

    // Get emission factor from CONFIG
    const emissionFactor = CONFIG[transportMode];

    if (emissionFactor === undefined) {
      console.error(`Transport mode '${transportMode}' not found in CONFIG`);
      return 0;
    }

    // Calculate: distance × emission factor
    const emission = distanceKm * emissionFactor;

    // Return rounded to 2 decimal places
    return Math.round(emission * 100) / 100;
  },

  /**
   * Calculate emissions for all transport modes and compare against car baseline
   * @param {number} distanceKm - Distance in kilometers
   * @returns {Array} Array of emission objects sorted by emission (lowest first)
   *          Each object: {mode: string, label: string, emission: number, percentageVsCar: number}
   */
  calculateAllModes(distanceKm) {
    // Validate input
    if (!distanceKm || distanceKm <= 0) {
      console.error("Distance must be greater than 0");
      return [];
    }

    const results = [];

    // Calculate car baseline for comparison
    const carEmission = this.calculateEmission(distanceKm, "car");

    // Iterate through each transport mode
    for (const mode in CONFIG.TRANSPORT_MODES) {
      // Calculate emission for this mode
      const emission = this.calculateEmission(distanceKm, mode);

      // Calculate percentage vs car baseline
      // Handle edge case where car emission is 0
      const percentageVsCar =
        carEmission > 0 ? (emission / carEmission) * 100 : 0;

      // Create result object
      results.push({
        mode: mode,
        label: CONFIG.TRANSPORT_MODES[mode].label,
        icon: CONFIG.TRANSPORT_MODES[mode].icon,
        color: CONFIG.TRANSPORT_MODES[mode].color,
        emission: emission,
        percentageVsCar: Math.round(percentageVsCar * 100) / 100,
      });
    }

    // Sort by emission (lowest first - best for environment)
    results.sort((a, b) => a.emission - b.emission);

    return results;
  },

  /**
   * Calculate CO2 savings by comparing two emissions
   * @param {number} emission - Actual emission in kg
   * @param {number} baselineEmission - Baseline emission to compare against (kg)
   * @returns {Object} {savedKg: number, percentage: number}
   */
  calculateSavings(emission, baselineEmission) {
    // Validate inputs
    if (emission < 0 || baselineEmission < 0) {
      console.error("Emissions cannot be negative");
      return { savedKg: 0, percentage: 0 };
    }

    // Calculate saved kg
    const savedKg = baselineEmission - emission;

    // Calculate percentage saved
    // Handle edge case where baseline is 0
    const percentage =
      baselineEmission > 0 ? (savedKg / baselineEmission) * 100 : 0;

    // Return object with values rounded to 2 decimals
    return {
      savedKg: Math.round(savedKg * 100) / 100,
      percentage: Math.round(percentage * 100) / 100,
    };
  },

  /**
   * Convert kg of CO2 to carbon credits
   * 1 credit = CONFIG.CARBON_CREDIT.KG_PER_CREDIT kg
   * @param {number} emissionKg - CO2 emission in kg
   * @returns {number} Number of carbon credits, rounded to 4 decimal places
   */
  calculateCarbonCredits(emissionKg) {
    // Validate input
    if (!emissionKg || emissionKg < 0) {
      console.error("Emission must be a positive number");
      return 0;
    }

    // Divide emission by kg per credit
    const credits = emissionKg / CONFIG.CARBON_CREDIT.KG_PER_CREDIT;

    // Return rounded to 4 decimal places
    return Math.round(credits * 10000) / 10000;
  },

  /**
   * Estimate the price range for carbon credits
   * @param {number} credits - Number of carbon credits
   * @returns {Object} {min: number, max: number, average: number} in BRL, rounded to 2 decimals
   */
  estimateCreditPrice(credits) {
    // Validate input
    if (!credits || credits < 0) {
      console.error("Credits must be a positive number");
      return { min: 0, max: 0, average: 0 };
    }

    // Calculate minimum price (credits × minimum price per credit)
    const min =
      credits * CONFIG.CARBON_CREDIT.PRICE_MIN_BRL;

    // Calculate maximum price (credits × maximum price per credit)
    const max =
      credits * CONFIG.CARBON_CREDIT.PRICE_MAX_BRL;

    // Calculate average price
    const average = (min + max) / 2;

    // Return object with values rounded to 2 decimals
    return {
      min: Math.round(min * 100) / 100,
      max: Math.round(max * 100) / 100,
      average: Math.round(average * 100) / 100,
    };
  },
};

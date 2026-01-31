/**
 * CONFIG - Global configuration object for the CO2 Emissions Calculator
 * Contains emission factors, transport mode metadata, carbon credit rates, and setup methods
 */

const CONFIG = {
  /**
   * Emission factors (CO2 in kg per km) for each transport mode
   */
  bicycle: 0,
  car: 0.12,
  bus: 0.089,
  truck: 0.96,

  /**
   * Metadata for each transport mode
   * Includes Portuguese labels, emoji icons, and UI colors
   */
  TRANSPORT_MODES: {
    bicycle: {
      label: "Bicicleta",
      icon: "🚴",
      color: "#8BC34A", // Light green
    },
    car: {
      label: "Carro",
      icon: "🚗",
      color: "#FF9800", // Orange
    },
    bus: {
      label: "Ônibus",
      icon: "🚌",
      color: "#2196F3", // Blue
    },
    truck: {
      label: "Caminhão",
      icon: "🚚",
      color: "#FF5252", // Red
    },
  },

  /**
   * Carbon credit configuration
   * Used to calculate equivalent carbon credits offset
   */
  CARBON_CREDIT: {
    KG_PER_CREDIT: 1000, // 1 credit = 1000 kg of CO2
    PRICE_MIN_BRL: 50, // Minimum price per credit in BRL
    PRICE_MAX_BRL: 150, // Maximum price per credit in BRL
  },

  /**
   * Populate the cities datalist with all available cities
   * Gets cities from RoutesDB and creates option elements for autocomplete
   */
  populateDatalist() {
    // Get all unique cities from RoutesDB
    const cities = RoutesDB.getAllCities();

    // Get the datalist element
    const datalist = document.getElementById("cities-list");

    if (!datalist) {
      console.error("Datalist element with id 'cities-list' not found");
      return;
    }

    // Clear existing options
    datalist.innerHTML = "";

    // Create and append option elements for each city
    cities.forEach((city) => {
      const option = document.createElement("option");
      option.value = city;
      datalist.appendChild(option);
    });

    console.log(`Populated datalist with ${cities.length} cities`);
  },

  /**
   * Setup distance auto-fill functionality
   * Listens to changes in origin/destination inputs and auto-fills distance
   * Handles manual distance override with checkbox
   */
  setupDistance() {
    // Get DOM elements
    const originInput = document.getElementById("origin");
    const destinationInput = document.getElementById("destination");
    const distanceInput = document.getElementById("distance");
    const manualCheckbox = document.getElementById("manual-distance");
    const helperText = document.querySelector(".calculator__helper");

    if (!originInput || !destinationInput || !distanceInput || !manualCheckbox) {
      console.error("Required distance setup elements not found");
      return;
    }

    // Helper function to attempt auto-fill distance
    const autoFillDistance = () => {
      const origin = originInput.value.trim();
      const destination = destinationInput.value.trim();

      if (!origin || !destination) {
        // Clear if either field is empty
        distanceInput.value = "";
        distanceInput.classList.remove("distance--success", "distance--error");
        helperText.textContent =
          "A distancia será preenchida automaticamente";
        helperText.style.color = "inherit";
        return;
      }

      // Try to find distance in the database
      const distance = RoutesDB.findDistance(origin, destination);

      if (distance !== null) {
        // Distance found - auto-fill and lock
        distanceInput.value = distance;
        distanceInput.readOnly = true;
        distanceInput.classList.add("distance--success");
        distanceInput.classList.remove("distance--error");
        helperText.textContent =
          "✓ Distância encontrada e preenchida automaticamente";
        helperText.style.color = "#27ae60"; // Green
        console.log(`Distance found: ${distance} km`);
      } else {
        // Distance not found - show error
        distanceInput.value = "";
        distanceInput.readOnly = true;
        distanceInput.classList.add("distance--error");
        distanceInput.classList.remove("distance--success");
        helperText.textContent =
          "⚠ Rota não encontrada. Ative 'Inserir distância manualmente' para continuar";
        helperText.style.color = "#e74c3c"; // Red
        console.log("Route not found in database");
      }
    };

    // Add change listeners to origin and destination inputs
    originInput.addEventListener("change", autoFillDistance);
    destinationInput.addEventListener("change", autoFillDistance);

    // Handle manual distance checkbox
    manualCheckbox.addEventListener("change", () => {
      if (manualCheckbox.checked) {
        // Enable manual entry
        distanceInput.readOnly = false;
        distanceInput.classList.remove("distance--success", "distance--error");
        distanceInput.value = "";
        helperText.textContent =
          "Digite manualmente a distância em quilômetros";
        helperText.style.color = "#f39c12"; // Orange/warning color
      } else {
        // Disable manual entry and try auto-fill again
        distanceInput.readOnly = true;
        autoFillDistance();
      }
    });

    console.log("Distance setup initialized");
  },
};

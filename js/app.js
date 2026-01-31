/*
 * App initialization and form handling
 * Sets up CONFIG and UI interactions and handles form submission.
 */

// Use DOMContentLoaded to ensure DOM is ready before accessing elements
document.addEventListener("DOMContentLoaded", () => {
  // 1. Populate city datalist for autocomplete
  if (typeof CONFIG.populateDatalist === "function") {
    CONFIG.populateDatalist();
  } else {
    console.error("CONFIG.populateDatalist is not defined");
  }

  // 2. Enable auto-distance behavior (uses CONFIG.setupDistance)
  if (typeof CONFIG.setupDistance === "function") {
    CONFIG.setupDistance();
  } else if (typeof CONFIG.setupDistanceAutoFill === "function") {
    // fallback if a differently named method exists
    CONFIG.setupDistanceAutoFill();
  } else {
    console.error("No CONFIG.setupDistance or CONFIG.setupDistanceAutoFill found");
  }

  // 3. Get the form element by id
  const calculatorForm = document.getElementById("calculator-form");
  if (!calculatorForm) {
    console.error("Form with id 'calculator-form' not found");
    return;
  }

  // 4. Add submit event listener to the form
  calculatorForm.addEventListener("submit", handleFormSubmit);

  // 5. Log initialization complete
  console.log("Calculadora inicialiazada!");
});


/**
 * Form submit handler
 * @param {Event} e
 */
function handleFormSubmit(e) {
  // 1. Prevent default form submission
  e.preventDefault();

  // 2. Retrieve all form values with clear variable names
  const originInputValue = document.getElementById("origin")
    ? document.getElementById("origin").value.trim()
    : "";

  const destinationInputValue = document.getElementById("destination")
    ? document.getElementById("destination").value.trim()
    : "";

  const distanceRaw = document.getElementById("distance")
    ? document.getElementById("distance").value
    : "";

  const distanceKm = parseFloat(distanceRaw);

  // transport mode radio — prefer name 'transport', fallback to 'transport-mode'
  const selectedTransportRadio =
    document.querySelector('input[name="transport"]:checked') ||
    document.querySelector('input[name="transport-mode"]:checked');

  const selectedTransportMode = selectedTransportRadio ? selectedTransportRadio.value : null;

  // 3. Validate inputs: origin, destination, distance > 0
  if (!originInputValue || !destinationInputValue) {
    alert("Por favor, preencha origem e destino.");
    return;
  }

  if (isNaN(distanceKm) || distanceKm <= 0) {
    alert("Por favor, informe uma distância válida maior que 0.");
    return;
  }

  if (!selectedTransportMode) {
    alert("Por favor, selecione um modo de transporte.");
    return;
  }

  // 4. Get the submit button element (first submit-type button inside form)
  const submitButton =
    e.target.querySelector('button[type="submit"]') ||
    e.target.querySelector("button");

  // 5. Show loading state on the button
  if (submitButton && typeof UI.showLoading === "function") {
    UI.showLoading(submitButton);
  }

  // 6. Hide previous results sections using UI.hideElement
  if (typeof UI.hideElement === "function") {
    UI.hideElement("results");
    UI.hideElement("comparison");
    UI.hideElement("carbon-credits");
  }

  // 7. Simulate processing delay
  setTimeout(() => {
    try {
      // Calculate emission for selected mode
      const emissionForSelectedMode = Calculator.calculateEmission(
        distanceKm,
        selectedTransportMode
      );

      // Calculate car emission as baseline
      const carBaselineEmission = Calculator.calculateEmission(distanceKm, "car");

      // Calculate savings compared to car
      const savings = Calculator.calculateSavings(
        emissionForSelectedMode,
        carBaselineEmission
      );

      // Calculate all modes comparison array
      const modesComparison = Calculator.calculateAllModes(distanceKm);

      // Calculate carbon credits and price estimate for the selected mode
      const credits = Calculator.calculateCarbonCredits(emissionForSelectedMode);
      const creditPrice = Calculator.estimateCreditPrice(credits);

      // Prepare objects for rendering
      const resultsData = {
        origin: originInputValue,
        destination: destinationInputValue,
        distance: distanceKm,
        emission: emissionForSelectedMode,
        mode: selectedTransportMode,
        savings: savings,
      };

      const comparisonHTML =
        typeof UI.renderComparison === "function"
          ? UI.renderComparison(modesComparison, selectedTransportMode)
          : "";

      const resultsHTML =
        typeof UI.renderResults === "function"
          ? UI.renderResults(resultsData)
          : "";

      const carbonCreditsHTML =
        typeof UI.renderCarbonCredits === "function"
          ? UI.renderCarbonCredits({ credits: credits, price: creditPrice })
          : "";

      // Inject HTML into corresponding content containers
      const resultsContent = document.getElementById("results-content");
      const comparisonContent = document.getElementById("comparison-content");
      const carbonCreditsContent = document.getElementById(
        "carbon-credits-content"
      );

      if (resultsContent) resultsContent.innerHTML = resultsHTML;
      if (comparisonContent) comparisonContent.innerHTML = comparisonHTML;
      if (carbonCreditsContent) carbonCreditsContent.innerHTML = carbonCreditsHTML;

      // Show the three result sections
      if (typeof UI.showElement === "function") {
        UI.showElement("results");
        UI.showElement("comparison");
        UI.showElement("carbon-credits");
      }

      // Scroll to results section for visibility
      if (typeof UI.scrollToElement === "function") {
        UI.scrollToElement("results");
      }

      // Hide loading state
      if (submitButton && typeof UI.hideLoading === "function") {
        UI.hideLoading(submitButton);
      }
    } catch (renderError) {
      // Log error and inform the user
      console.error(renderError);
      alert("Ocorreu um erro ao calcular os resultados. Tente novamente.");

      // Ensure loading is hidden on error
      if (submitButton && typeof UI.hideLoading === "function") {
        UI.hideLoading(submitButton);
      }
    }
  }, 1500);
}

// End of file

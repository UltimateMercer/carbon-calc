/**
 * UI - Global object for rendering and managing user interface
 * Handles formatting, display utilities, and rendering result sections
 */

const UI = {
  /* ===== UTILITY METHODS ===== */

  /**
   * Format a number with specified decimal places and thousand separators
   * @param {number} number - Number to format
   * @param {number} decimals - Number of decimal places (default: 2)
   * @returns {string} Formatted number string (e.g., "1.234,56")
   */
  formatNumber(number, decimals = 2) {
    // Format using toLocaleString with pt-BR locale for thousand separators and decimal comma
    return number.toLocaleString("pt-BR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  },

  /**
   * Format a value as Brazilian currency (Real)
   * @param {number} value - Value to format
   * @returns {string} Formatted currency string (e.g., "R$ 1.234,56")
   */
  formatCurrency(value) {
    // Use toLocaleString with pt-BR locale and currency style
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  },

  /**
   * Show an element by removing the 'hidden' class
   * @param {string} elementId - HTML element ID
   */
  showElement(elementId) {
    const element = document.getElementById(elementId);
    if (!element) {
      console.error(`Element with id '${elementId}' not found`);
      return;
    }
    element.classList.remove("hidden");
  },

  /**
   * Hide an element by adding the 'hidden' class
   * @param {string} elementId - HTML element ID
   */
  hideElement(elementId) {
    const element = document.getElementById(elementId);
    if (!element) {
      console.error(`Element with id '${elementId}' not found`);
      return;
    }
    element.classList.add("hidden");
  },

  /**
   * Scroll to an element smoothly
   * @param {string} elementId - HTML element ID
   */
  scrollToElement(elementId) {
    const element = document.getElementById(elementId);
    if (!element) {
      console.error(`Element with id '${elementId}' not found`);
      return;
    }
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  },

  /* ===== RENDERING METHODS ===== */

  /**
   * Render the main results section
   * @param {Object} data - Results data
   *        {origin, destination, distance, emission, mode, savings}
   * @returns {string} HTML string for results
   */
  renderResults(data) {
    const modeData = CONFIG.TRANSPORT_MODES[data.mode];
    const emissionColor = modeData ? modeData.color : "#333";

    // Build savings card HTML if applicable (non-car modes with savings)
    let savingsCard = "";
    if (data.mode !== "car" && data.savings && data.savings.savedKg > 0) {
      savingsCard = `
        <div class="results__card results__card--savings">
          <div class="results__card-icon">♻️</div>
          <div class="results__card-content">
            <p class="results__card-label">Emissões Economizadas</p>
            <p class="results__card-value">${this.formatNumber(data.savings.savedKg, 2)} kg</p>
            <p class="results__card-subtext">${this.formatNumber(data.savings.percentage, 1)}% menos que carro</p>
          </div>
        </div>
      `;
    }

    // Main results HTML structure with BEM naming
    return `
      <div class="results__container">
        <h2 class="results__title">Resultado do Cálculo</h2>
        
        <div class="results__cards-grid">
          <!-- Route Card -->
          <div class="results__card results__card--route">
            <div class="results__card-icon">🗺️</div>
            <div class="results__card-content">
              <p class="results__card-label">Rota</p>
              <p class="results__card-value">${data.origin}</p>
              <p class="results__card-arrow">→</p>
              <p class="results__card-value">${data.destination}</p>
            </div>
          </div>

          <!-- Distance Card -->
          <div class="results__card results__card--distance">
            <div class="results__card-icon">📏</div>
            <div class="results__card-content">
              <p class="results__card-label">Distância</p>
              <p class="results__card-value">${this.formatNumber(data.distance, 0)} km</p>
            </div>
          </div>

          <!-- Transport Mode Card -->
          <div class="results__card results__card--transport">
            <div class="results__card-icon">${modeData.icon}</div>
            <div class="results__card-content">
              <p class="results__card-label">Modo de Transporte</p>
              <p class="results__card-value">${modeData.label}</p>
            </div>
          </div>

          <!-- Emission Card (Main Result) -->
          <div class="results__card results__card--emission" style="border-color: ${emissionColor};">
            <div class="results__card-icon">🍃</div>
            <div class="results__card-content">
              <p class="results__card-label">Emissão de CO₂</p>
              <p class="results__card-value" style="color: ${emissionColor};">
                ${this.formatNumber(data.emission, 2)} kg
              </p>
              <p class="results__card-subtext">de dióxido de carbono</p>
            </div>
          </div>

          ${savingsCard}
        </div>
      </div>
    `;
  },

  /**
   * Render the comparison section with all transport modes
   * @param {Array} modesArray - Array of mode objects from Calculator.calculateAllModes()
   * @param {string} selectedMode - Currently selected transport mode
   * @returns {string} HTML string for comparison
   */
  renderComparison(modesArray, selectedMode) {
    // Find max emission for progress bar scaling
    const maxEmission = Math.max(...modesArray.map((m) => m.emission));

    // Determine progress bar color based on percentage
    const getBarColor = (percentage) => {
      if (percentage <= 25) return "#4CAF50"; // Green
      if (percentage <= 75) return "#FFC107"; // Yellow
      if (percentage <= 100) return "#FF9800"; // Orange
      return "#F44336"; // Red (>100%)
    };

    // Build HTML for each mode
    const modesHTML = modesArray
      .map((mode) => {
        const isSelected = mode.mode === selectedMode;
        const barPercentage =
          maxEmission > 0 ? (mode.emission / maxEmission) * 100 : 0;
        const barColor = getBarColor(mode.percentageVsCar);

        return `
          <div class="comparison__item ${isSelected ? "comparison__item--selected" : ""}">
            <!-- Mode Header with Badge -->
            <div class="comparison__item-header">
              <div class="comparison__item-title">
                <span class="comparison__item-icon">${mode.icon}</span>
                <span class="comparison__item-label">${mode.label}</span>
              </div>
              ${isSelected ? '<span class="comparison__item-badge">Selecionado</span>' : ""}
            </div>

            <!-- Emission Stats -->
            <div class="comparison__item-stats">
              <p class="comparison__stat">
                <span class="comparison__stat-label">Emissão:</span>
                <span class="comparison__stat-value">${this.formatNumber(mode.emission, 2)} kg CO₂</span>
              </p>
              <p class="comparison__stat">
                <span class="comparison__stat-label">vs Carro:</span>
                <span class="comparison__stat-value">${this.formatNumber(mode.percentageVsCar, 1)}%</span>
              </p>
            </div>

            <!-- Progress Bar -->
            <div class="comparison__progress-bar">
              <div
                class="comparison__progress-fill"
                style="width: ${barPercentage}%; background-color: ${barColor};"
              ></div>
            </div>
          </div>
        `;
      })
      .join("");

    // Tip box with helpful message
    const tipBox = `
      <div class="comparison__tip-box">
        <p class="comparison__tip-icon">💡</p>
        <p class="comparison__tip-text">
          Use <strong>bicicleta</strong> ou <strong>ônibus</strong> para reduzir significativamente 
          sua pegada de carbono!
        </p>
      </div>
    `;

    return `
      <div class="comparison__container">
        <h2 class="comparison__title">Comparação entre Modais</h2>
        <p class="comparison__subtitle">Veja como sua escolha se compara com outros transportes</p>
        
        <div class="comparison__items">
          ${modesHTML}
        </div>

        ${tipBox}
      </div>
    `;
  },

  /**
   * Render the carbon credits section
   * @param {Object} creditsData - Credits data {credits, price: {min, max, average}}
   * @returns {string} HTML string for carbon credits
   */
  renderCarbonCredits(creditsData) {
    const credits = creditsData.credits || 0;
    const price = creditsData.price || { min: 0, max: 0, average: 0 };

    return `
      <div class="carbon-credits__container">
        <h2 class="carbon-credits__title">Créditos de Carbono</h2>

        <!-- Credits Grid -->
        <div class="carbon-credits__grid">
          <!-- Credits Card -->
          <div class="carbon-credits__card">
            <div class="carbon-credits__card-header">
              <span class="carbon-credits__card-icon">🌍</span>
              <p class="carbon-credits__card-label">Créditos Necessários</p>
            </div>
            <p class="carbon-credits__card-value">${this.formatNumber(credits, 4)}</p>
            <p class="carbon-credits__card-helper">
              <small>1 crédito = 1.000 kg de CO₂</small>
            </p>
          </div>

          <!-- Price Card -->
          <div class="carbon-credits__card">
            <div class="carbon-credits__card-header">
              <span class="carbon-credits__card-icon">💰</span>
              <p class="carbon-credits__card-label">Valor Estimado</p>
            </div>
            <p class="carbon-credits__card-value">${this.formatCurrency(price.average)}</p>
            <p class="carbon-credits__card-range">
              de ${this.formatCurrency(price.min)} a ${this.formatCurrency(price.max)}
            </p>
          </div>
        </div>

        <!-- Info Box -->
        <div class="carbon-credits__info-box">
          <p class="carbon-credits__info-icon">ℹ️</p>
          <div class="carbon-credits__info-content">
            <h3 class="carbon-credits__info-title">O que são Créditos de Carbono?</h3>
            <p class="carbon-credits__info-text">
              Um crédito de carbono representa uma tonelada métrica de dióxido de carbono (CO₂) 
              reduzida ou removida da atmosfera. Organizações podem comprar créditos para 
              compensar suas emissões e contribuir para projetos ambientais.
            </p>
          </div>
        </div>

        <!-- Action Button -->
        <div class="carbon-credits__action">
          <button class="carbon-credits__button" title="Funcionalidade de demonstração">
            🌱 Compensar Emissões
          </button>
        </div>
      </div>
    `;
  },

  /**
   * Show loading state on a button
   * Saves original text and displays spinner
   * @param {HTMLElement} buttonElement - The button to show loading state
   */
  showLoading(buttonElement) {
    if (!buttonElement) {
      console.error("Button element not provided");
      return;
    }

    // Save original text in data attribute
    buttonElement.dataset.originalText = buttonElement.textContent;

    // Disable button
    buttonElement.disabled = true;

    // Show spinner and loading text
    buttonElement.innerHTML = '<span class="spinner"></span> Calculando...';
  },

  /**
   * Hide loading state and restore button to original state
   * @param {HTMLElement} buttonElement - The button to restore
   */
  hideLoading(buttonElement) {
    if (!buttonElement) {
      console.error("Button element not provided");
      return;
    }

    // Enable button
    buttonElement.disabled = false;

    // Restore original text from data attribute
    if (buttonElement.dataset.originalText) {
      buttonElement.textContent = buttonElement.dataset.originalText;
    }
  },
};

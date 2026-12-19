"use strict";

// ============================================
// RESISTOR STUDIO - COMPLETE JAVASCRIPT
// ============================================


// ============================================
// RESISTOR COLOUR DATABASE
// ============================================

const colors = [
    { name: "Black",  hex: "#171717", digit: 0, multiplier: 1, tolerance: null, temp: 250 },
    { name: "Brown",  hex: "#8B4513", digit: 1, multiplier: 10, tolerance: 1, temp: 100 },
    { name: "Red",    hex: "#ef3038", digit: 2, multiplier: 100, tolerance: 2, temp: 50 },
    { name: "Orange", hex: "#ff8c00", digit: 3, multiplier: 1000, tolerance: null, temp: 15 },
    { name: "Yellow", hex: "#facc15", digit: 4, multiplier: 10000, tolerance: null, temp: 25 },
    { name: "Green",  hex: "#16a34a", digit: 5, multiplier: 100000, tolerance: 0.5, temp: 20 },
    { name: "Blue",   hex: "#2563eb", digit: 6, multiplier: 1000000, tolerance: 0.25, temp: 10 },
    { name: "Violet", hex: "#9333ea", digit: 7, multiplier: 10000000, tolerance: 0.1, temp: 5 },
    { name: "Grey",   hex: "#9ca3af", digit: 8, multiplier: 100000000, tolerance: 0.05, temp: 1 },
    { name: "White",  hex: "#f8fafc", digit: 9, multiplier: 1000000000, tolerance: null, temp: null },
    { name: "Gold",   hex: "#d4af37", digit: null, multiplier: 0.1, tolerance: 5, temp: null },
    { name: "Silver", hex: "#c0c0c0", digit: null, multiplier: 0.01, tolerance: 10, temp: null },
    { name: "None",   hex: "transparent", digit: null, multiplier: null, tolerance: 20, temp: null }
];

const digitColors = colors.filter(c => c.digit !== null);
const multiplierColors = colors.filter(c => c.multiplier !== null);
const toleranceColors = colors.filter(c => c.tolerance !== null);
const temperatureColors = colors.filter(c => c.temp !== null);


// ============================================
// DOM ELEMENTS
// ============================================

const navItems = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page");

const pageTitle = document.getElementById("pageTitle");
const pageSubtitle = document.getElementById("pageSubtitle");

const bandSelectors = document.getElementById("bandSelectors");
const bandOptions = document.querySelectorAll(".band-option");

const result = document.getElementById("result");
const tolerance = document.getElementById("tolerance");
const range = document.getElementById("range");

const resetBtn = document.getElementById("resetBtn");
const copyBtn = document.getElementById("copyBtn");

const calculationContent = document.getElementById("calculationContent");

const reverseValue = document.getElementById("reverseValue");
const reverseUnit = document.getElementById("reverseUnit");
const reverseBands = document.getElementById("reverseBands");
const reverseBtn = document.getElementById("reverseBtn");
const reverseResult = document.getElementById("reverseResult");

const colorTable = document.getElementById("colorTable");


// ============================================
// APPLICATION VARIABLES
// ============================================

let currentBands = 4;

const defaultSelections = {
    4: ["Brown", "Black", "Red", "Gold"],
    5: ["Brown", "Black", "Black", "Red", "Brown"],
    6: ["Brown", "Black", "Black", "Red", "Brown", "Brown"]
};

let selectedColors = defaultSelections[4].map(
    name => colors.find(c => c.name === name)
);

let calculatedResult = null;


// ============================================
// PAGE NAVIGATION
// ============================================

const pageInformation = {
    dashboard: {
        title: "Dashboard",
        subtitle: "Welcome to your resistor calculation workspace."
    },
    calculator: {
        title: "Color Calculator",
        subtitle: "Calculate resistance using resistor colour bands."
    },
    reverse: {
        title: "Reverse Calculator",
        subtitle: "Find resistor colour bands from a resistance value."
    },
    chart: {
        title: "Color Reference",
        subtitle: "Explore the standard resistor colour code chart."
    },
    about: {
        title: "About Project",
        subtitle: "Learn more about Resistor Studio."
    }
};

function showPage(pageName) {

    if (!pageInformation[pageName]) return;

    const page = document.getElementById(pageName);

    if (!page) return;

    pages.forEach(p => p.classList.remove("active"));
    navItems.forEach(item => item.classList.remove("active"));

    page.classList.add("active");

    const activeNav = document.querySelector(
        `.nav-item[data-page="${pageName}"]`
    );

    if (activeNav) activeNav.classList.add("active");

    if (pageTitle) {
        pageTitle.textContent = pageInformation[pageName].title;
    }

    if (pageSubtitle) {
        pageSubtitle.textContent = pageInformation[pageName].subtitle;
    }
}

navItems.forEach(item => {

    item.addEventListener("click", () => {
        showPage(item.dataset.page);
    });

});

document.querySelectorAll("[data-go]").forEach(button => {

    button.addEventListener("click", () => {
        showPage(button.dataset.go);
    });

});


// ============================================
// BAND CONFIGURATION
// ============================================

function getBandConfiguration() {

    if (currentBands === 4) {

        return [
            { name: "Band 1", description: "First Significant Digit", type: "digit" },
            { name: "Band 2", description: "Second Significant Digit", type: "digit" },
            { name: "Band 3", description: "Multiplier", type: "multiplier" },
            { name: "Band 4", description: "Tolerance", type: "tolerance" }
        ];
    }

    if (currentBands === 5) {

        return [
            { name: "Band 1", description: "First Significant Digit", type: "digit" },
            { name: "Band 2", description: "Second Significant Digit", type: "digit" },
            { name: "Band 3", description: "Third Significant Digit", type: "digit" },
            { name: "Band 4", description: "Multiplier", type: "multiplier" },
            { name: "Band 5", description: "Tolerance", type: "tolerance" }
        ];
    }

    return [
        { name: "Band 1", description: "First Significant Digit", type: "digit" },
        { name: "Band 2", description: "Second Significant Digit", type: "digit" },
        { name: "Band 3", description: "Third Significant Digit", type: "digit" },
        { name: "Band 4", description: "Multiplier", type: "multiplier" },
        { name: "Band 5", description: "Tolerance", type: "tolerance" },
        { name: "Band 6", description: "Temperature Coefficient", type: "temperature" }
    ];
}

function getAvailableColors(type) {

    if (type === "digit") return digitColors;
    if (type === "multiplier") return multiplierColors;
    if (type === "tolerance") return toleranceColors;
    if (type === "temperature") return temperatureColors;

    return colors;
}


// ============================================
// CREATE BAND SELECTORS
// ============================================

function createBandOptions() {

    if (!bandSelectors) return;

    const configuration = getBandConfiguration();

    bandSelectors.innerHTML = "";

    configuration.forEach((band, index) => {

        const wrapper = document.createElement("div");
        wrapper.className = "band-field";

        const top = document.createElement("div");
        top.className = "band-field-top";

        const label = document.createElement("label");
        label.textContent = band.name;

        const description = document.createElement("small");
        description.textContent = band.description;

        top.append(label, description);

        const select = document.createElement("select");
        select.className = "band-select";
        select.dataset.index = index;

        const availableColors = getAvailableColors(band.type);

        availableColors.forEach(color => {

            const option = document.createElement("option");

            option.value = color.name;
            option.textContent = color.name;

            select.appendChild(option);

        });

        let selected = selectedColors[index];

        if (!selected || !availableColors.some(c => c.name === selected.name)) {

            selected = availableColors[0];
            selectedColors[index] = selected;

        }

        select.value = selected.name;

        select.addEventListener("change", event => {

            const newColor = colors.find(
                c => c.name === event.target.value
            );

            if (!newColor) return;

            selectedColors[index] = newColor;

            updateCalculator();

        });

        wrapper.append(top, select);

        bandSelectors.appendChild(wrapper);

    });

    updateCalculator();
}


// ============================================
// BAND COUNT BUTTONS
// ============================================

bandOptions.forEach(button => {

    button.addEventListener("click", () => {

        const newBandCount = Number(button.dataset.bands);

        if (![4, 5, 6].includes(newBandCount)) return;

        currentBands = newBandCount;

        bandOptions.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        selectedColors = defaultSelections[currentBands].map(
            name => colors.find(c => c.name === name)
        );

        createBandOptions();

    });

});


// ============================================
// FORMATTING FUNCTIONS
// ============================================

function formatResistance(value) {

    if (!Number.isFinite(value)) return "Invalid Value";

    if (value >= 1000000) {
        return `${Number((value / 1000000).toPrecision(6))} MΩ`;
    }

    if (value >= 1000) {
        return `${Number((value / 1000).toPrecision(6))} kΩ`;
    }

    return `${Number(value.toPrecision(6))} Ω`;
}

function formatNumber(value) {

    return Number(value.toPrecision(6)).toLocaleString("en-IN");

}

function formatMultiplier(value) {

    if (value >= 1000000000) return `${value / 1000000000} billion`;
    if (value >= 1000000) return `${value / 1000000} million`;
    if (value >= 1000) return `${value / 1000} thousand`;

    return String(value);
}


// ============================================
// RESISTANCE CALCULATION
// ============================================

function calculateResistance() {

    const digitCount = currentBands === 4 ? 2 : 3;

    const digits = selectedColors
        .slice(0, digitCount)
        .map(color => color.digit)
        .join("");

    const significantValue = Number(digits);

    const multiplier = selectedColors[digitCount].multiplier;

    const toleranceValue = selectedColors[digitCount + 1].tolerance;

    const resistance = significantValue * multiplier;

    const toleranceAmount = resistance * toleranceValue / 100;

    const minValue = resistance - toleranceAmount;

    const maxValue = resistance + toleranceAmount;

    const temperature = currentBands === 6
        ? selectedColors[5].temp
        : null;

    return {
        digits,
        significantValue,
        multiplier,
        toleranceValue,
        toleranceAmount,
        resistance,
        minValue,
        maxValue,
        temperature
    };
}


// ============================================
// RESISTOR VISUAL UPDATE
// ============================================

function updateResistor() {

    const visualBands = document.querySelectorAll(".resistor-band");

    visualBands.forEach((band, index) => {

        band.classList.remove("visible", "tolerance-band");

        if (index < currentBands) {

            band.style.backgroundColor = selectedColors[index].hex;

            band.classList.add("visible");

            if (index === currentBands - 1) {
                band.classList.add("tolerance-band");
            }

        }

    });

}


// ============================================
// CALCULATION BREAKDOWN
// ============================================

function updateCalculationSteps(data) {

    if (!calculationContent) return;

    const digitCount = currentBands === 4 ? 2 : 3;

    const digitBands = selectedColors.slice(0, digitCount);

    const multiplierBand = selectedColors[digitCount];

    const toleranceBand = selectedColors[digitCount + 1];

    const digitHTML = digitBands.map(color => `
        <span class="calc-color" style="background:${color.hex}"></span>
        ${color.name}: ${color.digit}
    `).join("<br>");

    let html = `
        <div class="calc-step">
            <div class="calc-number">01</div>
            <div class="calc-info">
                <h4>Significant Digits</h4>
                <p>${digitHTML}</p>
                <p>Combined digits: <strong>${data.digits}</strong></p>
            </div>
        </div>

        <div class="calc-step">
            <div class="calc-number">02</div>
            <div class="calc-info">
                <h4>Multiplier</h4>
                <p>
                    <span class="calc-color" style="background:${multiplierBand.hex}"></span>
                    ${multiplierBand.name} = × ${formatMultiplier(data.multiplier)}
                </p>
            </div>
        </div>

        <div class="calc-step">
            <div class="calc-number">03</div>
            <div class="calc-info">
                <h4>Tolerance</h4>
                <p>
                    <span class="calc-color" style="background:${toleranceBand.hex}"></span>
                    ${toleranceBand.name} = ±${data.toleranceValue}%
                </p>
                <p>Tolerance represents possible resistance variation.</p>
            </div>
        </div>
    `;

    if (currentBands === 6) {

        const tempColor = selectedColors[5];

        html += `
            <div class="calc-step">
                <div class="calc-number">04</div>
                <div class="calc-info">
                    <h4>Temperature Coefficient</h4>
                    <p>
                        <span class="calc-color" style="background:${tempColor.hex}"></span>
                        ${tempColor.name} = ${tempColor.temp} ppm/°C
                    </p>
                </div>
            </div>
        `;
    }

    html += `
        <div class="calc-formula">
            <span>FINAL CALCULATION</span>
            <strong>
                ${data.significantValue} × ${formatNumber(data.multiplier)}<br>
                = ${formatNumber(data.resistance)} Ω<br>
                = ${formatResistance(data.resistance)}
            </strong>
        </div>

        <div class="calc-final">
            ✓ Final Resistance: ${formatResistance(data.resistance)}
            ±${data.toleranceValue}%
        </div>

        <div class="calc-step">
            <div class="calc-number">05</div>
            <div class="calc-info">
                <h4>Resistance Tolerance Range</h4>
                <p>
                    Tolerance amount =
                    ${formatNumber(data.resistance)} ×
                    ${data.toleranceValue}/100
                </p>
                <p>
                    = ${formatNumber(data.toleranceAmount)} Ω
                </p>
                <p>Minimum = ${formatResistance(data.minValue)}</p>
                <p>Maximum = ${formatResistance(data.maxValue)}</p>
            </div>
        </div>
    `;

    calculationContent.innerHTML = html;

}


// ============================================
// UPDATE CALCULATOR
// ============================================

function updateCalculator() {

    const data = calculateResistance();

    calculatedResult = data;

    updateResistor();

    if (result) {
        result.textContent = formatResistance(data.resistance);
    }

    if (tolerance) {
        tolerance.textContent = `±${data.toleranceValue}% Tolerance`;
    }

    if (range) {
        range.textContent =
            `Range: ${formatResistance(data.minValue)} – ${formatResistance(data.maxValue)}`;
    }

    updateCalculationSteps(data);

}


// ============================================
// RESET BUTTON
// ============================================

if (resetBtn) {

    resetBtn.addEventListener("click", () => {

        selectedColors = defaultSelections[currentBands].map(
            name => colors.find(c => c.name === name)
        );

        createBandOptions();

    });

}


// ============================================
// COPY RESULT
// ============================================

if (copyBtn) {

    copyBtn.addEventListener("click", async () => {

        if (!calculatedResult) return;

        const data = calculatedResult;

        const text = [
            "RESISTOR STUDIO",
            `Band Type: ${currentBands} Bands`,
            `Resistance: ${formatResistance(data.resistance)}`,
            `Tolerance: ±${data.toleranceValue}%`,
            `Minimum: ${formatResistance(data.minValue)}`,
            `Maximum: ${formatResistance(data.maxValue)}`,
            `Colour Code: ${selectedColors.map(c => c.name).join(" - ")}`
        ].join("\n");

        try {

            await navigator.clipboard.writeText(text);

            copyBtn.textContent = "✓ Copied Successfully";

            setTimeout(() => {
                copyBtn.textContent = "▣ Copy Result";
            }, 1800);

        } catch (error) {

            copyBtn.textContent = "Copy not available";

            setTimeout(() => {
                copyBtn.textContent = "▣ Copy Result";
            }, 1800);

        }

    });

}


// ============================================
// REVERSE CALCULATOR
// ============================================

function findReverseCode(value, bandCount) {

    const digitCount = bandCount === 4 ? 2 : 3;

    const tolerance = colors.find(c => c.name === "Gold");

    let bestMatch = null;

    let smallestDifference = Infinity;

    for (const multiplierColor of multiplierColors) {

        const multiplier = multiplierColor.multiplier;

        const significant = value / multiplier;

        const rounded = Math.round(significant);

        const maxDigits = Math.pow(10, digitCount);

        if (
            rounded < Math.pow(10, digitCount - 1) ||
            rounded >= maxDigits
        ) {
            continue;
        }

        const reconstructed = rounded * multiplier;

        const difference = Math.abs(value - reconstructed);

        if (difference < smallestDifference) {

            smallestDifference = difference;

            const digitString = String(rounded).padStart(digitCount, "0");

            const digitBands = digitString.split("").map(Number).map(
                digit => digitColors.find(c => c.digit === digit)
            );

            bestMatch = {
                digitBands,
                multiplierColor,
                tolerance,
                reconstructed,
                difference
            };

        }

    }

    return bestMatch;

}


function calculateReverse() {

    if (!reverseValue || !reverseUnit || !reverseBands || !reverseResult) {
        return;
    }

    const input = Number(reverseValue.value);

    const unit = Number(reverseUnit.value);

    const bandCount = Number(reverseBands.value);

    if (!Number.isFinite(input) || input <= 0) {

        reverseResult.innerHTML = `
            <p class="muted">
                Please enter a valid positive resistance value.
            </p>
        `;

        return;
    }

    const value = input * unit;

    if (!Number.isFinite(value) || value <= 0) {

        reverseResult.innerHTML = `
            <p class="muted">
                The entered value is outside the supported range.
            </p>
        `;

        return;
    }

    if (![4, 5, 6].includes(bandCount)) return;

    const match = findReverseCode(value, bandCount);

    if (!match) {

        reverseResult.innerHTML = `
            <p class="muted">
                This value cannot be represented with the selected standard
                band configuration. Try another value.
            </p>
        `;

        return;
    }

    const bandColors = [
        ...match.digitBands,
        match.multiplierColor,
        match.tolerance
    ];

    if (bandCount === 6) {
        bandColors.push(colors.find(c => c.name === "Brown"));
    }

    const colorHTML = bandColors.map((color, index) => `
        <div class="reverse-color">
            <span class="color-dot" style="background:${color.hex}"></span>
            Band ${index + 1}: ${color.name}
        </div>
    `).join("");

    const toleranceAmount = match.reconstructed * 0.05;

    reverseResult.innerHTML = `
        <h3>Calculated Resistor Colour Code</h3>

        <div class="reverse-color-list">
            ${colorHTML}
        </div>

        <div class="calc-formula">
            <span>RESISTANCE CALCULATION</span>
            <strong>
                ${match.reconstructed} Ω<br>
                = ${formatResistance(match.reconstructed)}
            </strong>
        </div>

        <div class="calc-step">
            <div class="calc-info">
                <h4>Calculation Details</h4>
                <p>
                    Significant digits:
                    ${match.digitBands.map(c => c.digit).join("")}
                </p>
                <p>
                    Multiplier:
                    × ${match.multiplierColor.multiplier}
                </p>
                <p>Tolerance: ±5%</p>
                <p>
                    Minimum:
                    ${formatResistance(match.reconstructed - toleranceAmount)}
                </p>
                <p>
                    Maximum:
                    ${formatResistance(match.reconstructed + toleranceAmount)}
                </p>
                <p>
                    Difference from requested value:
                    ${formatResistance(match.difference)}
                </p>
            </div>
        </div>
    `;

}

if (reverseBtn) {

    reverseBtn.addEventListener("click", calculateReverse);

}


// ============================================
// COLOR REFERENCE TABLE
// ============================================

function createColorTable() {

    if (!colorTable) return;

    colorTable.innerHTML = "";

    colors.forEach(color => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <span class="calc-color"
                    style="background:${color.hex};
                    ${color.name === "None" ? "border:1px dashed #999;" : ""}">
                </span>
                ${color.name}
            </td>

            <td>
                ${color.digit !== null ? color.digit : "—"}
            </td>

            <td>
                ${color.multiplier !== null ? "×" + color.multiplier : "—"}
            </td>

            <td>
                ${color.tolerance !== null ? "±" + color.tolerance + "%" : "—"}
            </td>

            <td>
                ${color.temp !== null ? color.temp + " ppm/°C" : "—"}
            </td>
        `;

        colorTable.appendChild(row);

    });

}


// ============================================
// INITIALIZE APPLICATION
// ============================================

function initializeApp() {

    createBandOptions();

    createColorTable();

    showPage("dashboard");

}

initializeApp();


// ============================================
// END OF RESISTOR STUDIO
// ============================================
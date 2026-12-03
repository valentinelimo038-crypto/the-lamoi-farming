
// ==================================
// LAMOI FARM MANAGEMENT SYSTEM
// ==================================


// ==================================
// 1. EXPENSE TRACKER
// ==================================

let expenses = JSON.parse(localStorage.getItem("lamoiExpenses")) || [];

function addExpense() {
    const name = document.getElementById("expense-name").value.trim();
    const amount = Number(document.getElementById("expense-amount").value);

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid expense name and amount.");
        return;
    }

    expenses.push({ name, amount });

    localStorage.setItem("lamoiExpenses", JSON.stringify(expenses));

    displayExpenses();
    
    document.getElementById("expense-name").value = "";
    document.getElementById("expense-amount").value = "";
}

function displayExpenses() {
    const list = document.getElementById("expense-list");
    const totalDisplay = document.getElementById("total-expenses");

    if (!list || !totalDisplay) return;

    list.innerHTML = "";

    let total = 0;

    expenses.forEach(function(expense) {
        total += expense.amount;

        const item = document.createElement("p");
        item.textContent =
            `${expense.name}: KSh ${expense.amount.toLocaleString()}`;

        list.appendChild(item);
    });

    totalDisplay.textContent = total.toLocaleString();

    localStorage.setItem("lamoiExpenses", JSON.stringify(expenses));
}


// ==================================
// 2. INCOME TRACKER
// ==================================

let incomes = JSON.parse(localStorage.getItem("lamoiIncomes")) || [];

function addIncome() {
    const name = document.getElementById("income-name").value.trim();
    const amount = Number(document.getElementById("income-amount").value);

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid income source and amount.");
        return;
    }

    incomes.push({ name, amount });

    localStorage.setItem("lamoiIncomes", JSON.stringify(incomes));

    displayIncomes();

    document.getElementById("income-name").value = "";
    document.getElementById("income-amount").value = "";
}

function displayIncomes() {
    const list = document.getElementById("income-list");
    const totalDisplay = document.getElementById("total-income");
    const profitDisplay = document.getElementById("farm-profit");

    if (!list || !totalDisplay || !profitDisplay) return;

    list.innerHTML = "";

    let totalIncome = 0;

    incomes.forEach(function(income) {
        totalIncome += income.amount;

        const item = document.createElement("p");
        item.textContent =
            `${income.name}: KSh ${income.amount.toLocaleString()}`;

        list.appendChild(item);
    });

    const totalExpenses = expenses.reduce(
        (sum, expense) => sum + expense.amount, 0
    );

    const profit = totalIncome - totalExpenses;

    totalDisplay.textContent = totalIncome.toLocaleString();

    profitDisplay.textContent =
        `KSh ${profit.toLocaleString()} (${profit >= 0 ? "Profit" : "Loss"})`;

    localStorage.setItem("lamoiIncomes", JSON.stringify(incomes));
}


// ==================================
// 3. WEATHER FORECAST
// ==================================

async function getFarmWeather() {
    const location = document.getElementById("farm-location").value.trim();

    if (!location) {
        alert("Please enter your farm location.");
        return;
    }

    document.getElementById("conditions").textContent =
        "Finding your farm location...";

    try {
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to search for this location.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("Location not found. Try adding the country.");
        }

        const farm = geoData.results[0];

        document.getElementById("weather-location").textContent =
            `${farm.name}, ${farm.country}`;

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${farm.latitude}&longitude=${farm.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum&forecast_days=7&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to retrieve weather information.");
        }

        const weather = await weatherResponse.json();
        const current = weather.current;

        document.getElementById("temperature").textContent =
            `${current.temperature_2m} °C`;

        document.getElementById("conditions").textContent =
            getWeatherDescription(current.weather_code);

        document.getElementById("rain").textContent =
            `Current rainfall: ${current.precipitation} mm`;

        document.getElementById("humidity").textContent =
            `Humidity: ${current.relative_humidity_2m}%`;

        document.getElementById("wind").textContent =
            `Wind speed: ${current.wind_speed_10m} km/h`;

        const forecast = weather.daily;

        document.getElementById("forecast").innerHTML =
            forecast.time.map((day, index) => `
                <div class="feature-card">
                    <h4>${day}</h4>
                    <p>High: ${forecast.temperature_2m_max[index]} °C</p>
                    <p>Low: ${forecast.temperature_2m_min[index]} °C</p>
                    <p>Rain chance: ${forecast.precipitation_probability_max[index]}%</p>
                    <p>Expected rain: ${forecast.precipitation_sum[index]} mm</p>
                </div>
            `).join("");

    } catch (error) {
        document.getElementById("conditions").textContent = error.message;
    }
}


// Weather descriptions

function getWeatherDescription(code) {
    if (code === 0) return "Clear sky";
    if ([1, 2, 3].includes(code)) return "Partly cloudy or cloudy";
    if ([45, 48].includes(code)) return "Foggy";
    if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
    if ([61, 63, 65, 66, 67].includes(code)) return "Rain";
    if ([71, 73, 75, 77].includes(code)) return "Snow";
    if ([80, 81, 82].includes(code)) return "Rain showers";
    if ([85, 86].includes(code)) return "Snow showers";
    if ([95, 96, 99].includes(code)) return "Thunderstorm";

    return "Weather information available";
}


// ==================================
// 4. LOAD SAVED FARM RECORDS
// ==================================

displayExpenses();
displayIncomes();

// ==================================
// 5. MAIZE FARM MANAGEMENT
// ==================================

let maizeRecords = JSON.parse(
    localStorage.getItem("lamoiMaizeRecords")
) || [];

function addMaizeRecord() {
    const field = document.getElementById("field-name").value.trim();
    const planting = document.getElementById("planting-date").value;
    const harvest = document.getElementById("harvest-date").value;
    const variety = document.getElementById("maize-variety").value.trim();
    const size = Number(document.getElementById("farm-size").value);

    if (!field || !planting || !harvest || !variety ||
        !Number.isFinite(size) || size <= 0) {
        alert("Please complete all maize farm details.");
        return;
    }

    if (harvest <= planting) {
        alert("Harvest date must be after the planting date.");
        return;
    }

    maizeRecords.push({
        field,
        planting,
        harvest,
        variety,
        size
    });

    localStorage.setItem(
        "lamoiMaizeRecords",
        JSON.stringify(maizeRecords)
    );

    displayMaizeRecords();

    document.getElementById("field-name").value = "";
    document.getElementById("planting-date").value = "";
    document.getElementById("harvest-date").value = "";
    document.getElementById("maize-variety").value = "";
    document.getElementById("farm-size").value = "";
}

function displayMaizeRecords() {
    const container = document.getElementById("maize-records");

    if (!container) return;

    container.innerHTML = "";

    maizeRecords.forEach(function(record) {
        const card = document.createElement("div");
        card.className = "feature-card";

        const title = document.createElement("h4");
        title.textContent = record.field;

        const details = document.createElement("p");
        details.textContent =
            `Variety: ${record.variety} | Size: ${record.size} acres | Planting: ${record.planting} | Harvest: ${record.harvest}`;

        card.appendChild(title);
        card.appendChild(details);
        container.appendChild(card);
    });
}

displayMaizeRecords();

// ==================================
// 6. DAIRY MANAGEMENT
// ==================================

let cows = JSON.parse(localStorage.getItem("lamoiCows")) || [];
let milkRecords = JSON.parse(localStorage.getItem("lamoiMilk")) || [];

function addCow() {
    const name = document.getElementById("cow-name").value.trim();
    const id = document.getElementById("cow-id").value.trim();
    const breed = document.getElementById("cow-breed").value;
    const age = Number(document.getElementById("cow-age").value);

    if (!name || !id || !breed ||
        document.getElementById("cow-age").value === "" ||
        !Number.isFinite(age) || age < 0) {
        alert("Please complete all cow details.");
        return;
    }

    if (cows.some(cow => cow.id.toLowerCase() === id.toLowerCase())) {
        alert("This cow identification number already exists.");
        return;
    }

    cows.push({ name, id, breed, age });

    localStorage.setItem("lamoiCows", JSON.stringify(cows));

    displayCows();

    document.getElementById("cow-name").value = "";
    document.getElementById("cow-id").value = "";
    document.getElementById("cow-breed").value = "";
    document.getElementById("cow-age").value = "";
}

function displayCows() {
    const list = document.getElementById("cow-list");
    const select = document.getElementById("milk-cow");

    if (!list || !select) return;

    list.innerHTML = "";
    select.innerHTML = '<option value="">Select a cow</option>';

    cows.forEach(cow => {
        const item = document.createElement("p");
        item.textContent =
            `${cow.name} (${cow.id}) - ${cow.breed}, ${cow.age} years`;

        list.appendChild(item);

        const option = document.createElement("option");
        option.value = cow.id;
        option.textContent = `${cow.name} (${cow.id})`;

        select.appendChild(option);
    });

    localStorage.setItem("lamoiCows", JSON.stringify(cows));
}

function addMilkRecord() {
    const cowId = document.getElementById("milk-cow").value;
    const quantity = Number(document.getElementById("milk-quantity").value);
    const date = document.getElementById("milk-date").value;

    if (!cowId || !date ||
        !Number.isFinite(quantity) || quantity <= 0) {
        alert("Please select a cow and enter valid milk details.");
        return;
    }

    milkRecords.push({ cowId, quantity, date });

    localStorage.setItem("lamoiMilk", JSON.stringify(milkRecords));

    displayMilkRecords();

    document.getElementById("milk-quantity").value = "";
}

function displayMilkRecords() {
    const list = document.getElementById("milk-list");
    const totalDisplay = document.getElementById("total-milk");

    if (!list || !totalDisplay) return;

    list.innerHTML = "";

    let total = 0;

    milkRecords.forEach(record => {
        const cow = cows.find(item => item.id === record.cowId);
        total += record.quantity;

        const item = document.createElement("p");
        item.textContent =
            `${record.date} - ${cow ? cow.name : record.cowId}: ${record.quantity} litres`;

        list.appendChild(item);
    });

    totalDisplay.textContent = total.toLocaleString();

    localStorage.setItem("lamoiMilk", JSON.stringify(milkRecords));
}

displayCows();
displayMilkRecords();

// ==================================
// 7. MILK SALES AND DAIRY INCOME
// ==================================

let milkSales = JSON.parse(
    localStorage.getItem("lamoiMilkSales")
) || [];

function addMilkSale() {
    const date = document.getElementById("sale-date").value;
    const litres = Number(document.getElementById("milk-sold").value);
    const price = Number(document.getElementById("milk-price").value);

    if (!date || !Number.isFinite(litres) ||
        !Number.isFinite(price) || litres <= 0 || price <= 0) {
        alert("Please enter valid milk sale details.");
        return;
    }

    const total = litres * price;

    milkSales.push({
        date: date,
        litres: litres,
        price: price,
        total: total
    });

    localStorage.setItem("lamoiMilkSales", JSON.stringify(milkSales));

    displayMilkSales();

    document.getElementById("milk-sold").value = "";
    document.getElementById("milk-price").value = "";
}

function displayMilkSales() {
    const list = document.getElementById("milk-sales-list");
    const incomeDisplay = document.getElementById("dairy-income");

    if (!list || !incomeDisplay) return;

    list.innerHTML = "";

    let totalIncome = 0;

    milkSales.forEach(function(sale) {
        totalIncome += sale.total;

        const item = document.createElement("p");

        item.textContent =
            `${sale.date}: ${sale.litres} litres × KSh ${sale.price} = KSh ${sale.total.toLocaleString()}`;

        list.appendChild(item);
    });

    incomeDisplay.textContent = totalIncome.toLocaleString();

    localStorage.setItem("lamoiMilkSales", JSON.stringify(milkSales));
}

displayMilkSales();


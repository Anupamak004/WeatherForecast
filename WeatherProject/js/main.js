// Parse and load the CSV file
Papa.parse("city_coordinates.csv", {
  download: true,
  header: true,
  complete: function (results) {
    let dropdown = document.getElementById("cityDropdown");

    results.data.forEach((row) => {
      if (row.city && row.country) {
        let option = document.createElement("option");
        option.value = `${row.latitude},${row.longitude}`;
        option.text = `${row.city}, ${row.country}`;
        dropdown.appendChild(option);
      }
    });
  },
});

// Listen for city selection
// Listen for city selection
document.getElementById("cityDropdown").addEventListener("change", function () {
  const val = this.value;
  const output = document.getElementById("weatherOutput");
  const loading = document.getElementById("loading");

  output.innerHTML = ""; // Clear old forecast
  loading.style.display = "block"; // Show loading spinner

  if (!val) {
    loading.style.display = "none";
    return;
  }

  const [lat, lon] = val.split(",");

  const url = `http://www.7timer.info/bin/api.pl?lon=${lon}&lat=${lat}&product=civillight&output=json`;

  fetch(url)
    .then((response) => response.json())
    .then((data) => {
      loading.style.display = "none"; // Hide loading spinner
      displayWeather(data.dataseries);
    })
    .catch((err) => {
      loading.style.display = "none";
      console.error("Error fetching weather:", err);
      output.innerHTML = "<p>Error loading weather data.</p>";
    });
});

// Display forecast with formatted date and images
function displayWeather(forecast) {
  const output = document.getElementById("weatherOutput");
  output.innerHTML = ""; // ✅ Completely remove old city forecast

  const weatherNames = {
    clear: "Clear",
    cloudy: "Cloudy",
    fog: "Fog",
    humid: "Humid",
    ishower: "Isolated Showers",
    lightrain: "Light Rain",
    lightsnow: "Light Snow",
    mcloudy: "Mostly Cloudy",
    oshower: "Occasional Showers",
    pcloudy: "Partly Cloudy",
    rain: "Rain",
    rainsnow: "Rain and Snow",
    snow: "Snow",
    tsrain: "Thunderstorm with Rain",
    tstorm: "Thunderstorm",
    ts: "Thunderstorm",
    windy: "Windy",
  };

  // Create one fresh container
  const container = document.createElement("div");
  container.classList.add("weather-container");

  forecast.forEach((day) => {
    const div = document.createElement("div");
    div.classList.add("weather-card");

    // Format date
    const dateStr = day.date.toString();
    const year = parseInt(dateStr.substring(0, 4));
    const month = parseInt(dateStr.substring(4, 6)) - 1;
    const date = parseInt(dateStr.substring(6, 8));
    const formattedDate = new Date(year, month, date).toLocaleDateString(
      "en-US",
      { weekday: "short", month: "short", day: "numeric" }
    );

    // Image
    let imgSrc = `images/${day.weather}.png`;
    if (!weatherNames[day.weather]) imgSrc = "images/default.png";

    const dateElem = document.createElement("h4");
    dateElem.textContent = formattedDate;

    const img = document.createElement("img");
    img.src = imgSrc;
    img.alt = weatherNames[day.weather] || "Unknown";
    img.classList.add("weather-icon");

    const tempElem = document.createElement("p");
    tempElem.textContent = `Temp: ${day.temp2m.min}°C - ${day.temp2m.max}°C`;

    const condElem = document.createElement("p");
    condElem.textContent = `Condition: ${
      weatherNames[day.weather] || day.weather
    }`;

    div.append(dateElem, img, tempElem, condElem);
    container.appendChild(div);
  });

  output.appendChild(container);
}

const apiKey = "d9299909b8a42d3b4ac1fc0c5599d619"; // Replace with your OpenWeather API Key
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

window.onload = () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(showWeather, () => {
      getWeatherByCity("Manila"); // Default if user denies location
    });
  } else {
    getWeatherByCity("Manila");
  }
};

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city !== "") {
    getWeatherByCity(city);
    cityInput.value = "";
  }
});

cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});

async function showWeather(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;

  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

  const [currentRes, forecastRes] = await Promise.all([
    fetch(currentUrl),
    fetch(forecastUrl),
  ]);

  const currentData = await currentRes.json();
  const forecastData = await forecastRes.json();

  displayCurrent(currentData);
  displayForecast(forecastData);
  setTheme(currentData.weather[0].icon);
}

async function getWeatherByCity(city) {
  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

  const [currentRes, forecastRes] = await Promise.all([
    fetch(currentUrl),
    fetch(forecastUrl),
  ]);

  const currentData = await currentRes.json();
  const forecastData = await forecastRes.json();

  if (currentData.cod === 200) {
    displayCurrent(currentData);
    displayForecast(forecastData);
    setTheme(currentData.weather[0].icon);
  } else {
    alert("City not found! Please try again.");
  }
}

function displayCurrent(data) {
  document.getElementById("city").innerText = data.name;
  document.getElementById("temperature").innerText = `${Math.round(data.main.temp)}°C`;
  document.getElementById("description").innerText = data.weather[0].description;
  document.getElementById("icon").src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  const today = new Date();
  document.getElementById("date").innerText = today.toDateString();
}

function displayForecast(data) {
  const forecastEl = document.getElementById("forecast");
  forecastEl.innerHTML = "";

  for (let i = 0; i < data.list.length; i += 8) {
    const day = data.list[i];
    const date = new Date(day.dt_txt);
    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });

    const div = document.createElement("div");
    div.classList.add("forecast-day");
    div.innerHTML = `
      <p>${dayName}</p>
      <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="">
      <p>${Math.round(day.main.temp)}°C</p>
    `;
    forecastEl.appendChild(div);
  }
}

function setTheme(iconCode) {
  const body = document.body;
  if (iconCode.includes("n")) {
    body.style.background = "var(--night-bg)";
  } else {
    body.style.background = "var(--day-bg)";
  }
}

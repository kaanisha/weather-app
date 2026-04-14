const apiKey='19074f9da03fa6cdaf19544c8377c642'
const searchInput=document.querySelector('.inp')
const searchBtn=document.querySelector('.btn')
const cityName=document.querySelector('#city-name')
const temperature=document.querySelector('#temperature')
const feelsLike=document.querySelector('#feels-like')
const humidity=document.querySelector('#humidity')
const wind=document.querySelector('#wind')
const precipitation=document.querySelector('#precipitation')
const date=document.querySelector('#date')
const hourlyList=document.querySelector('#hourly-list')
const dailyRow=document.querySelector('#daily-row')
const weatherGrid=document.querySelector('.weather-grid')
const loader=document.querySelector('#loader')

searchBtn.addEventListener('click',function(){
    const city=searchInput.value
    if(city ===''){
        alert('Please enter a city name!')
        return
    }
    getWeather(city)
})

searchInput.addEventListener('keypress',function(e){
    if(e.key === 'Enter'){
        const city=searchInput.value
        if(city ===''){
            alert('Please enter a city name!')
            return
        }
        getWeather(city)
    }
})

async function getWeather(city){
    loader.classList.add('active')
    weatherGrid.classList.remove('loaded')

    const url=`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    const response = await fetch(url)
    const data = await response.json()
    console.log(data)

    cityName.textContent = data.name
    temperature.textContent = Math.round(data.main.temp) + '°'
    feelsLike.textContent = Math.round(data.main.feels_like) + '°'
    humidity.textContent = data.main.humidity + '%'
    wind.textContent = data.wind.speed + ' km/h'
    const rain = data.rain ? data.rain['1h'] + ' mm' : '0 mm'
    precipitation.textContent = rain
    const now=new Date()
    const options={weekday:'long',year:'numeric',month:'long',day:'numeric'}
    date.textContent=now.toLocaleDateString('en-US',options)

    const lat = data.coord.lat
    const lon = data.coord.lon
    await getForecast(lat, lon)
    loader.classList.remove('active')
    weatherGrid.classList.add('loaded')
}

async function getForecast(lat, lon){
    const url=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,weathercode,is_day&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`
    const response = await fetch(url)
    const data = await response.json()
    console.log(data)

    hourlyList.innerHTML=''
    const currentHour = new Date().getHours()
    for(let i=currentHour;i<currentHour+8;i++){
        const time = data.hourly.time[i].split('T')[1]
        const temp = Math.round(data.hourly.temperature_2m[i])
        const isDay = data.hourly.is_day[i] === 1
        const icon = getWeatherIcon(data.hourly.weathercode[i], isDay)

        hourlyList.innerHTML += `
            <div class="hourly-item">
                <i class="wi ${icon}"></i>
                <p>${time}</p>
                <p>${temp}°</p>
            </div>
        `
    }

    dailyRow.innerHTML=''
    for(let i=0;i<7;i++){
        const day = new Date(data.daily.time[i]).toLocaleDateString('en-US', {weekday: 'short'})
        const temp = Math.round(data.daily.temperature_2m_max[i])
        const tempMin = Math.round(data.daily.temperature_2m_min[i])
        const icon = getWeatherIcon(data.daily.weathercode[i])

        dailyRow.innerHTML += `
            <div class="day-card">
                <p>${day}</p>
                <i class="wi ${icon}"></i>
                <p>${temp}°</p>
                <p>${tempMin}°</p>
            </div>
        `
    }
}

function getWeatherIcon(code, isDay = true) {
    if(code === 0) return isDay ? 'wi-day-sunny' : 'wi-night-clear'
    if(code <= 2) return isDay ? 'wi-day-cloudy' : 'wi-night-cloudy'
    if(code <= 3) return 'wi-cloud'
    if(code <= 48) return 'wi-fog'
    if(code <= 67) return isDay ? 'wi-day-rain' : 'wi-night-rain'
    if(code <= 77) return 'wi-snow'
    if(code <= 82) return 'wi-showers'
    if(code <= 99) return 'wi-thunderstorm'
    return 'wi-cloud'
}
navigator.geolocation.getCurrentPosition(
    async function(position){
        const lat = position.coords.latitude
        const lon = position.coords.longitude
        const response = await fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`)
        const data = await response.json()
        getWeather(data[0].name)
    },
    function(){
        getWeather('Delhi')
    }
)
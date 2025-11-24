import './style.css'
import { setupCounter } from './counter.js'
import axios from 'axios';
let now = new Date();
const day = now.getDate();
const month = now.getMonth() + 1;
const year = now.getFullYear();
// const time = now.toLocaleTimeString("en-GB", {
//   hour: "2-digit",
//   minute: "2-digit",

// });
let timezone = "Asia/Riyadh"; // المنطقة الزمنية للرياض
let localTime = new Intl.DateTimeFormat("en-US", {
  timeZone: timezone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false


}).format(new Date());
let clockInterval = null;
let timarInterval = null;
let currentPrayer = "";
let currentPrayerTime = "";


function timing() {
  localTime = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false

  }).format(new Date());
  let arrTiming = localTime.split(":");
  let houre = +arrTiming[0];
  let minute = +arrTiming[1];
  let second = +arrTiming[2];


  if (clockInterval !== null) {
    clearInterval(clockInterval);
  }

  // 🔹 ابدأ مؤقت جديد
  clockInterval = setInterval(() => {

    second++;

    if (second === 60) {
      second = 0;
      minute++;
    }
    if (minute === 60) {
      minute = 0;
      houre++;
    }
    if (houre === 24) {
      houre = 0;
    }

    document.querySelector(".second").innerHTML = `:${String(second).padStart(2, '0')}`;
    document.querySelector(".minute").innerHTML = `:${String(minute).padStart(2, '0')}`;
    document.querySelector(".houre").innerHTML = String(houre).padStart(2, '0');

  }, 1000);




}


function timar() {
  localTime = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false

  }).format(new Date());

  let arrTiming = localTime.split(":");
  let [houre, minute, second] = arrTiming.map(Number);
  let newTime = new Date();
  newTime.setHours(houre, minute, second, 0);
  let arrCurrentPrayerTime = currentPrayerTime.split(":");
  let prayerHoure = Number(arrCurrentPrayerTime[0]);
  let prayerMinute = Number(arrCurrentPrayerTime[1].split(" ")[0]);

  let prayerTime = new Date();
  prayerTime.setHours(prayerHoure, prayerMinute, 0, 0);
  // console.log(( ) /60/60/24  );
  let diff = prayerTime.getTime() - newTime.getTime();

  // let prayerHoure =+arrCurrentPrayerTime[0];
  // let prayerMinute =+arrCurrentPrayerTime[1].split(" ")[0];
  let houreOfTimar = Math.floor(diff / (1000 * 60 * 60));
  if (houreOfTimar < 0) houreOfTimar *= -1;
  let minuteOfTimar = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (minuteOfTimar < 0) minuteOfTimar *= -1;
  let secondsOfTimar = Math.floor((diff % (1000 * 60)) / 1000);
  // let houreOfTimar =houre - prayerHoure;

  // let minuteOfTimar = minute - prayerMinute;


  if (timarInterval !== null) {
    clearInterval(timarInterval);
  }

  // // 🔹 ابدأ مؤقت جديد
  timarInterval = setInterval(() => {

    second--;

    if (second === 0) {
      second = 59;
      minuteOfTimar--;
    }
    if (minuteOfTimar === 0) {
      minuteOfTimar = 59;
      houreOfTimar--;
    }
    if (houreOfTimar === 0) {
      houreOfTimar = 0;
    }

    document.querySelector(".second-timar").innerHTML = `:${String(second).padStart(2, '0')}`;
    document.querySelector(".minute-timar").innerHTML = `:${String(minuteOfTimar).padStart(2, '0')}`;
    document.querySelector(".houre-timar").innerHTML = String(houreOfTimar).padStart(2, '0');

  }, 1000);


}

let mainCommon = "Saudi Arabia";
let mainCpital = "Riyadh";
let lat = "";
let lon = "";

const citySelect = document.querySelector("#citys");
const changeBtn = document.querySelector("#btn");
const searchInput = document.querySelector("#search-contry");
// 🔹 إضافة عدّاد للوقت المتبقي للصلاة
// 🔹 تلوين الصلاة القادمة
// 🔹 تلقي إشعار عند دخول وقت الصلاة
// Make a request for a user with a given ID

//عدم تغير الوقت عند تغير الدولة////////////

axios.get(`https://restcountries.com/v3.1/all?fields=name,capital,cca2`)
  .then((response) => {
    const myResponse = response.data;
    myResponse.forEach((e) => {
      let common = e.name.common;
      let capital = e.capital[0];
      //  console.log(e.capital[0]);
      citySelect.innerHTML += `
      <option value="${common}">${common}</option>     
      `
    })


    changeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const selectedCountry = searchInput.value;
      localStorage.setItem("selectedCountry", selectedCountry);
      mainCommon = selectedCountry;

      myResponse.forEach((e) => {
        if (e.name.common === mainCommon) {
          mainCpital = e.capital[0];
          localStorage.setItem("selectedCapital", mainCpital);
          document.querySelector(".salwat").innerHTML = ""
          getLatLon();
          getAlathan();





        }

      })


    })



  })

let myTimings = "";
let myTimingsArr = "";
function getAlathan() {
  axios.get(`https://api.aladhan.com/v1/calendarByCity?city=${mainCpital}&country=${mainCommon}&month=${month}&year=${year}`)
    .then((response) => {
      // handle success
      document.querySelector(".location").innerHTML = `
       <h2 class=" self-center text-3xl  font-bold"><i class="fa-solid fa-location-dot text-3xl"></i>${mainCommon}</h2>
    <h4 class=" self-end font-bold">,${mainCpital}</h4>
      `;
      // 



      const myResponse = response.data;
      const myResponseArr = response.data.data[day];

      myTimings = myResponseArr.timings;
      myTimingsArr = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]

      let myPrayer = [];




      Object.entries(myResponseArr.timings).forEach((e) => {
        switch (e[0]) {
          case "Fajr":
            myPrayer.push(e);
            break;
          case "Sunrise":
            myPrayer.push(e);
            break;
          case "Dhuhr":
            myPrayer.push(e);
            break;
          case "Asr":
            myPrayer.push(e);
            break;
          case "Maghrib":
            myPrayer.push(e);
            break;
          case "Isha":
            myPrayer.push(e);
            break;
          default:
            break;
        }
      })

      for (let prayer in myPrayer) {
        let myPrayerName = myPrayer[prayer][0];
        let myPrayerTime = myPrayer[prayer][1];




        document.querySelector(".salwat").innerHTML +=
          `
             <div class="box  bg-blue-950 shadow ${myPrayerName} shadow-s text-white text-center w-30 justify-self-center items-center p-5 rounded-2xl">
             <h4 class="p-2 font-bold">${myPrayerName}</h4>
            <span>${myPrayerTime}</span>
             </div>
              `;
      }





      comparingTimes();
      timing();
      timar();

    })
    .catch(function (error) {
      // handle error
      console.log(error);
    })

}

function comparingTimes() {
  if (currentPrayer !== "") {
    document.querySelector(`.${currentPrayer}`).classList.remove("bg-white", "text-blue", "shadow-sm", "drop-shadow-sm", "shadow-black");
    document.querySelector(`.${currentPrayer}`).classList.add("bg-blue-950", "text-white");
  }
  for (let i = 0; i < myTimingsArr.length; i++) {
    if (localTime <= myTimings[myTimingsArr[i]]) {
      currentPrayer = myTimingsArr[i];
      currentPrayerTime = myTimings[myTimingsArr[i]];
      document.querySelector(`.${myTimingsArr[i]}`).classList.remove("bg-blue-950", "text-white");
      document.querySelector(`.${myTimingsArr[i]}`).classList.add("bg-white", "text-blue", "shadow-sm", "drop-shadow-sm", "shadow-black");
      document.querySelector(".current-prayer").innerHTML = `${currentPrayer}`;
      break;
    } else if (localTime >= myTimings["Isha"]) {
      currentPrayer = "Fajr";
      currentPrayerTime = myTimings["Fajr"];
      document.querySelector(`.Fajr`).classList.remove("bg-blue-950", "text-white");
      document.querySelector(`.Fajr`).classList.add("bg-white", "text-blue", "shadow-sm", "drop-shadow-sm", "shadow-black");
      document.querySelector(".current-prayer").innerHTML = `${currentPrayer}`;

    }

  }

}
function getLatLon() {
  axios.get(`https://nominatim.openstreetmap.org/search?city=${mainCpital}&format=json`)
    .then((response) => {
      let myResponse = response.data;


      let successCity = false;
      for (let i = 0; i < myResponse.length; i++) {
        if (myResponse[i].type === "city") {
          successCity = true;
          lat = myResponse[i].lat;
          lon = myResponse[i].lon;

        }
      }
      if (!successCity) {
        for (let i = 0; i < myResponse.length; i++) {
          if (myResponse[i].type === "residential") {

            lat = myResponse[i].lat;
            lon = myResponse[i].lon;

          }
        }

      }

      getTimeZone();




    })
}
// getLatLon();
getAlathan();
// key Api : fa0f31a2557340a9ad20d35937aad60e

function getTimeZone() {
  axios.get(`https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&apiKey=fa0f31a2557340a9ad20d35937aad60e`)
    .then((response) => {
      let myResponse = response.data;
      let myTimeZone = myResponse.features[0].properties.timezone.name;
      timezone = myTimeZone;
      localTime = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false

      }).format(new Date());
      comparingTimes();
      timing();
      timar();


    })
}

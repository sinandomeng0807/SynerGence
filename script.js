const places = [
  {id:"burnham",n:"Burnham Park",c:"Nature",x:376,y:207,lx:-8,a:"end",q:"Burnham Park, Baguio",d:"The city’s central park, with a small lake for pedal boats, bike rentals and open lawns.",t:"Free entry"},
  {id:"session",n:"Session Road",c:"Food & Markets",x:404,y:200,lx:10,a:"start",q:"Session Road, Baguio",d:"Baguio’s main street for cafés, bookshops, bakeries and people-watching.",t:"Best in the evening"},
  {id:"market",n:"City Market",c:"Food & Markets",x:394,y:179,lx:10,a:"start",q:"Baguio City Market",d:"Fresh strawberries, vegetables, local coffee, woven goods and pasalubong.",t:"Go early"},
  {id:"botanical",n:"Botanical Garden",c:"Nature",x:516,y:181,lx:0,a:"middle",ly:-14,q:"Baguio Botanical Garden",d:"Landscaped gardens with Igorot village replicas and shaded paths.",t:"1–2 hours"},
  {id:"wright",n:"Wright Park & The Mansion",c:"Views",x:577,y:171,lx:0,a:"middle",ly:-14,q:"Wright Park, Baguio",d:"Famous for its pony rides and reflecting pool, facing the presidential summer residence.",t:"Photo stop"},
  {id:"mines",n:"Mines View Park",c:"Views",x:682,y:149,lx:-12,a:"end",q:"Mines View Park, Baguio",d:"A lookout over the Itogon mountains with souvenir stalls and local snacks.",t:"Sunset views"},
  {id:"johnhay",n:"Camp John Hay",c:"Nature",x:543,y:284,lx:0,a:"middle",ly:22,q:"Camp John Hay, Baguio",d:"Pine forest trails, the Cemetery of Negativism and upscale dining.",t:"Half day"},
  {id:"tamawan",n:"Tam-awan Village",c:"Culture",x:213,y:125,lx:10,a:"start",q:"Tam-awan Village, Baguio",d:"A reconstructed Cordillera village with huts, art studios and a gallery.",t:"1–2 hours"},
  {id:"bencab",n:"BenCab Museum",c:"Culture",x:52,y:227,lx:10,a:"start",ly:-12,q:"BenCab Museum, Asin Road, Baguio",d:"Contemporary Filipino art and Cordillera artifacts in a hillside setting, with a garden café.",t:"2 hours"}
];

const googleMapsDirections = "https://www.google.com/maps/dir/?api=1";
const svgNamespace = "http://www.w3.org/2000/svg";
let selectedPlaceId = null;

function $(id) {
  return document.getElementById(id);
}

function addOption(select, value, text) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  select.appendChild(option);
}

const fromSelect = $("from");
const toSelect = $("to");
addOption(fromSelect, "", "My current location");

places.forEach((place) => {
  addOption(fromSelect, place.id, place.n);
  addOption(toSelect, place.id, place.n);
});

function findPlace(id) {
  return places.find((place) => place.id === id);
}

function pickPlace(id) {
  const place = findPlace(id);
  if (!place) return;

  selectedPlaceId = id;
  toSelect.value = id;
  document.querySelectorAll(".mk").forEach((marker) => {
    marker.classList.toggle("on", marker.dataset.id === id);
  });
  $("info").innerHTML = `<b>${place.n}</b><br>${place.d}<br><em>${place.c} · ${place.t}</em>`;
}

const pins = $("pins");
places.forEach((place) => {
  const marker = document.createElementNS(svgNamespace, "g");
  marker.setAttribute("class", "mk");
  marker.dataset.id = place.id;
  marker.setAttribute("tabindex", "0");
  marker.setAttribute("role", "button");
  marker.setAttribute("aria-label", place.n);

  const circle = document.createElementNS(svgNamespace, "circle");
  circle.setAttribute("cx", place.x);
  circle.setAttribute("cy", place.y);
  circle.setAttribute("r", 8);

  const label = document.createElementNS(svgNamespace, "text");
  label.setAttribute("x", place.x + place.lx);
  label.setAttribute("y", place.y + (place.ly || 4));
  label.setAttribute("text-anchor", place.a);
  label.textContent = place.n;

  marker.append(circle, label);
  marker.addEventListener("click", () => pickPlace(place.id));
  marker.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pickPlace(place.id);
    }
  });
  pins.appendChild(marker);
});

function openDirections(fromId, toId, mode) {
  const destination = findPlace(toId);
  if (!destination) return;

  let url = `${googleMapsDirections}&destination=${encodeURIComponent(destination.q)}`;
  if (fromId) {
    const origin = findPlace(fromId);
    if (origin) url += `&origin=${encodeURIComponent(origin.q)}`;
  }
  url += `&travelmode=${mode === "two-wheeler" ? "two-wheeler" : mode}`;
  window.open(url, "_blank", "noopener");
}

$("go").addEventListener("click", () => {
  if (fromSelect.value === toSelect.value) {
    $("info").textContent = "Choose a different start and destination.";
    return;
  }
  openDirections(fromSelect.value, toSelect.value, $("mode").value);
});

pickPlace("burnham");

const categories = ["All", ...new Set(places.map((place) => place.c))];
let currentCategory = "All";

function renderPlaces() {
  const chips = $("chips");
  chips.replaceChildren();

  categories.forEach((category) => {
    const button = document.createElement("button");
    button.className = "chip";
    button.type = "button";
    button.textContent = category;
    button.setAttribute("aria-pressed", category === currentCategory);
    button.addEventListener("click", () => {
      currentCategory = category;
      renderPlaces();
    });
    chips.appendChild(button);
  });

  const cards = $("cards");
  cards.replaceChildren();
  places
    .filter((place) => currentCategory === "All" || place.c === currentCategory)
    .forEach((place) => {
      const card = document.createElement("article");
      card.className = "card";

      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = place.c;
      const heading = document.createElement("h3");
      heading.textContent = place.n;
      const description = document.createElement("p");
      description.textContent = place.d;
      const row = document.createElement("div");
      row.className = "row";
      const showButton = document.createElement("button");
      showButton.type = "button";
      showButton.textContent = "Show on map";
      showButton.addEventListener("click", () => {
        pickPlace(place.id);
        $("map").scrollIntoView();
      });
      const navigateLink = document.createElement("a");
      navigateLink.href = `${googleMapsDirections}&destination=${encodeURIComponent(place.q)}`;
      navigateLink.target = "_blank";
      navigateLink.rel = "noopener";
      navigateLink.textContent = "Navigate";
      row.append(showButton, navigateLink);
      card.append(tag, heading, description, row);
      cards.appendChild(card);
    });
}

renderPlaces();

const itinerary = [
  {title:"Day 1 · City centre",stops:[["8:30 AM","burnham","Start with a morning stroll or pedal boat ride while the park is quiet."],["10:30 AM","market","Sample strawberries and coffee, and shop for pasalubong."],["12:30 PM","session","Lunch at a café or bakery along Baguio’s main street."],["3:00 PM","botanical","An easy, shaded walk through the gardens and village replicas."]]},
  {title:"Day 2 · Pines & viewpoints",stops:[["9:00 AM","johnhay","Walk the pine trails and have a late brunch."],["1:30 PM","wright","Pony rides, the reflecting pool and a photo of The Mansion gates."],["4:30 PM","mines","Catch the afternoon light over the mountains and try local snacks."]]},
  {title:"Day 3 · Art & culture",stops:[["9:30 AM","tamawan","Explore the village huts, art studios and gallery."],["11:30 AM","bencab","See the museum collections, then lunch at the garden café."],["3:30 PM","session","A last walk for souvenirs and snacks before heading home."]]}
];
let selectedDay = 0;

function renderItinerary() {
  const dayButtons = $("days");
  dayButtons.replaceChildren();
  itinerary.forEach((day, index) => {
    const button = document.createElement("button");
    button.className = "chip";
    button.type = "button";
    button.textContent = `Day ${index + 1}`;
    button.setAttribute("aria-pressed", index === selectedDay);
    button.addEventListener("click", () => {
      selectedDay = index;
      renderItinerary();
    });
    dayButtons.appendChild(button);
  });

  const day = itinerary[selectedDay];
  $("daytitle").textContent = day.title;
  const ids = day.stops.map((stop) => stop[1]);
  let routeUrl = `${googleMapsDirections}&origin=${encodeURIComponent(findPlace(ids[0]).q)}&destination=${encodeURIComponent(findPlace(ids[ids.length - 1]).q)}`;
  const waypoints = ids.slice(1, -1).map((id) => findPlace(id).q).join("|");
  if (waypoints) routeUrl += `&waypoints=${encodeURIComponent(waypoints)}`;
  $("fullroute").href = `${routeUrl}&travelmode=driving`;

  const timeline = $("tl");
  timeline.replaceChildren();
  day.stops.forEach(([time, id, description]) => {
    const place = findPlace(id);
    const item = document.createElement("li");
    const timeLabel = document.createElement("span");
    timeLabel.className = "time";
    timeLabel.textContent = time;
    const heading = document.createElement("h3");
    heading.textContent = place.n;
    const text = document.createElement("p");
    text.textContent = description;
    const row = document.createElement("div");
    row.className = "row";
    const showButton = document.createElement("button");
    showButton.type = "button";
    showButton.textContent = "Show on map";
    showButton.addEventListener("click", () => {
      pickPlace(place.id);
      $("map").scrollIntoView();
    });
    const navigateLink = document.createElement("a");
    navigateLink.href = `${googleMapsDirections}&destination=${encodeURIComponent(place.q)}`;
    navigateLink.target = "_blank";
    navigateLink.rel = "noopener";
    navigateLink.textContent = "Navigate";
    row.append(showButton, navigateLink);
    item.append(timeLabel, heading, text, row);
    timeline.appendChild(item);
  });
}

renderItinerary();


      document.addEventListener("DOMContentLoaded", function () {
       

     if (!document.getElementById("map") || !listingData) return;
        const [lng, lat] = listingData.coordinates;

        const map = L.map("map").setView([lat, lng], 13);

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);

        const popupContent = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = listingData.title;

        const address = document.createElement("div");
        address.textContent = `${listingData.location}, ${listingData.country}`;

        popupContent.appendChild(title);
        popupContent.appendChild(address);

        L.marker([lat, lng])
          .addTo(map)
          .bindPopup(popupContent)
 
         .openPopup();
      });
   
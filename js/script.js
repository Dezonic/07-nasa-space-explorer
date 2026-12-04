
// NASA Space Explorer App
// Project 7 - script.js

// NASA APOD API
const API_URL = "https://science.nasa.gov/wp-json/wp/v2/apod-basic/";
const API_KEY = "DEMO_KEY";

// Get the HTML elements
const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");
const gallery = document.getElementById("gallery");
const searchButton = document.querySelector(".filters button");

// Space facts for the LevelUp feature
const spaceFacts = [
    "A day on Venus is longer than a year on Venus.",
    "Neutron stars can spin approximately 600 times per second.",
    "The Sun makes up about 99.8% of the mass of our solar system.",
    "There are more stars in the universe than grains of sand on Earth.",
    "Saturn could float in water because its average density is lower than water.",
    "Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.",
    "Jupiter has the shortest day of all the planets in our solar system.",
    "Footprints left on the Moon could remain there for millions of years.",
    "The International Space Station travels around Earth at approximately 17,500 miles per hour.",
    "Space is completely silent because sound needs a medium to travel through."
];

// Display a random space fact
function displayRandomFact() {
    const randomIndex = Math.floor(Math.random() * spaceFacts.length);

    const factSection = document.createElement("section");
    factSection.className = "space-fact";

    factSection.innerHTML = `
        <h2>🌌 Did You Know?</h2>
        <p>${spaceFacts[randomIndex]}</p>
    `;

    const header = document.querySelector(".site-header");
    header.insertAdjacentElement("afterend", factSection);
}

// Create the modal window
function createModal() {
    const modal = document.createElement("div");

    modal.id = "imageModal";
    modal.className = "modal";

    modal.innerHTML = `
        <div class="modal-content">
            <button class="close-modal" aria-label="Close modal">&times;</button>
            <div id="modalDetails"></div>
        </div>
    `;

    document.body.appendChild(modal);

    const closeButton = modal.querySelector(".close-modal");

    closeButton.addEventListener("click", closeModal);

    // Close when clicking outside the modal
    modal.addEventListener("click", function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    // Close with the Escape key
    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape") {
            closeModal();
        }
    });
}

// Open the modal with information about a selected photo
function openModal(photo) {
    const modal = document.getElementById("imageModal");
    const modalDetails = document.getElementById("modalDetails");

    modalDetails.innerHTML = "";

    const title = document.createElement("h2");
    title.textContent = photo.title;

    const date = document.createElement("p");
    date.className = "modal-date";
    date.textContent = photo.date;

    const explanation = document.createElement("p");
    explanation.className = "modal-explanation";
    explanation.textContent = photo.explanation;

    modalDetails.appendChild(title);
    modalDetails.appendChild(date);

    if (photo.media_type === "image") {
        const image = document.createElement("img");

        image.src = photo.hdurl || photo.url;
        image.alt = photo.title;

        modalDetails.appendChild(image);
    } else {
        const videoLink = document.createElement("a");

        videoLink.href = photo.url;
        videoLink.textContent = "Watch this NASA space video";
        videoLink.target = "_blank";
        videoLink.rel = "noopener noreferrer";
        videoLink.className = "video-link";

        modalDetails.appendChild(videoLink);
    }

    modalDetails.appendChild(explanation);

    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
}

// Close the modal
function closeModal() {
    const modal = document.getElementById("imageModal");

    if (modal) {
        modal.style.display = "none";
        document.body.style.overflow = "";
    }
}

// Display a loading message
function showLoading() {
    gallery.innerHTML = `
        <div class="loading-message">
            <h2>🚀 Loading space photos...</h2>
            <p>Getting your daily dose of the universe!</p>
        </div>
    `;
}

// Display an error message
function showError(message) {
    gallery.innerHTML = `
        <div class="error-message">
            <h2>⚠️ Something went wrong</h2>
            <p>${message}</p>
            <p>Please check your dates and try again.</p>
        </div>
    `;
}

// Display the NASA photos in the gallery
function displayPhotos(photos) {
    gallery.innerHTML = "";

    if (!photos || photos.length === 0) {
        gallery.innerHTML = `
            <div class="placeholder">
                <h2>No space photos found.</h2>
                <p>Try selecting another date range.</p>
            </div>
        `;
        return;
    }

    // Put the newest photos first
    photos.sort((a, b) => new Date(b.date) - new Date(a.date));

    photos.forEach(function(photo) {
        const card = document.createElement("div");
        card.className = "gallery-item";

        if (photo.media_type === "image") {
            const image = document.createElement("img");

            image.src = photo.hdurl || photo.url;
            image.alt = photo.title;
            image.loading = "lazy";

            card.appendChild(image);
        } else {
            // Handle video entries
            const videoContainer = document.createElement("div");
            videoContainer.className = "video-placeholder";

            videoContainer.innerHTML = `
                <span>🎥</span>
                <p>Video Entry</p>
            `;

            card.appendChild(videoContainer);
        }

        const title = document.createElement("h3");
        title.textContent = photo.title;

        const date = document.createElement("p");
        date.className = "photo-date";
        date.textContent = photo.date;

        const viewButton = document.createElement("button");
        viewButton.className = "view-button";
        viewButton.textContent = photo.media_type === "image"
            ? "View Details"
            : "View Video Details";

        viewButton.addEventListener("click", function() {
            openModal(photo);
        });

        card.appendChild(title);
        card.appendChild(date);
        card.appendChild(viewButton);

        // Make the entire card clickable
        card.addEventListener("click", function(event) {
            if (event.target.tagName !== "BUTTON") {
                openModal(photo);
            }
        });

        gallery.appendChild(card);
    });
}

// Fetch photos from NASA's APOD API
async function getSpaceImages() {
    const startDate = startDateInput.value;
    const endDate = endDateInput.value;

    // Validate date selections
    if (!startDate || !endDate) {
        showError("Please select both a start date and an end date.");
        return;
    }

    if (startDate > endDate) {
        showError("The start date cannot be after the end date.");
        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = "Loading...";
    showLoading();

    try {
        // Build the request URL
        const params = new URLSearchParams({
            api_key: API_KEY,
            start_date: startDate,
            end_date: endDate
        });

        const requestURL = `${API_URL}?${params.toString()}`;

        // Fetch NASA data
        const response = await fetch(requestURL);

        if (!response.ok) {
            throw new Error(
                `NASA API returned error ${response.status}. Please try again later.`
            );
        }

        // Convert response into JSON
        const data = await response.json();

        // Handle both a single object and an array
        const photos = Array.isArray(data) ? data : [data];

        // Display results
        displayPhotos(photos);

    } catch (error) {
        console.error("NASA API Error:", error);

        showError(
            error.message.includes("503")
                ? "NASA's servers are temporarily unavailable. Please wait a moment and try again."
                : error.message
        );

    } finally {
        searchButton.disabled = false;
        searchButton.textContent = "Get Space Images";
    }
}

// Set the maximum selectable date to today
function initializeDates() {
    const today = new Date();

    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    startDateInput.max = todayString;
    endDateInput.max = todayString;

    // Default the date range to the last seven days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 6);

    const startString = [
        sevenDaysAgo.getFullYear(),
        String(sevenDaysAgo.getMonth() + 1).padStart(2, "0"),
        String(sevenDaysAgo.getDate()).padStart(2, "0")
    ].join("-");

    startDateInput.value = startString;
    endDateInput.value = todayString;
}

// Start the application
document.addEventListener("DOMContentLoaded", function() {
    displayRandomFact();
    createModal();
    initializeDates();

    searchButton.addEventListener("click", getSpaceImages);

    // Automatically load the default date range
    getSpaceImages();
});

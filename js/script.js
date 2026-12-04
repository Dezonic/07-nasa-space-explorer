
let gallery;
let startDateInput;
let endDateInput;
let searchButton;

document.addEventListener("DOMContentLoaded", function () {
    gallery = document.getElementById("gallery");
    startDateInput = document.getElementById("startDate");
    endDateInput = document.getElementById("endDate");

    // Find the search button using common IDs first
    searchButton =
        document.getElementById("searchButton") ||
        document.getElementById("getImagesBtn") ||
        document.getElementById("getSpaceImages") ||
        document.getElementById("searchBtn");

    // If no matching ID exists, find the button by its text
    if (!searchButton) {
        const buttons = document.querySelectorAll("button");

        searchButton = Array.from(buttons).find(function (button) {
            return button.textContent.toLowerCase().includes("get space images");
        });
    }

    if (!gallery || !startDateInput || !endDateInput || !searchButton) {
        console.error("Missing HTML elements. Check the IDs for gallery, startDate, endDate, and the search button.");
        return;
    }

    // Set the default date range to the last seven days
    const today = new Date();
    const sevenDaysAgo = new Date();

    sevenDaysAgo.setDate(today.getDate() - 6);

    endDateInput.value = formatInputDate(today);
    startDateInput.value = formatInputDate(sevenDaysAgo);

    // Connect the button to the search function
    searchButton.addEventListener("click", function (event) {
        event.preventDefault();
        getSpaceImages();
    });

    // Load photos when the page opens
    getSpaceImages();
});

function formatInputDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatNASAdate(date) {
    return date.replaceAll("-", "").slice(2);
}

async function getSpaceImages() {
    if (!gallery || !startDateInput || !endDateInput) {
        console.error("The gallery or date inputs could not be found.");
        return;
    }

    const startDate = startDateInput.value;
    const endDate = endDateInput.value;

    if (!startDate || !endDate) {
        showError("Please select both dates.");
        return;
    }

    if (startDate > endDate) {
        showError("The start date cannot be after the end date.");
        return;
    }

    if (searchButton) {
        searchButton.disabled = true;
        searchButton.textContent = "Loading...";
    }

    showLoading();

    try {
        const params = new URLSearchParams({
            date_from: formatNASAdate(startDate),
            date_to: formatNASAdate(endDate),
            per_page: "25"
        });

        const requestURL =
            `https://science.nasa.gov/wp-json/wp/v2/apod-basic?${params}`;

        console.log("Requesting NASA photos:", requestURL);

        const response = await fetch(requestURL);

        if (!response.ok) {
            throw new Error(`NASA API Error: ${response.status}`);
        }

        const photos = await response.json();

        if (!Array.isArray(photos)) {
            throw new Error("NASA returned an unexpected response.");
        }

        if (photos.length === 0) {
            showError("No photos were found for these dates.");
            return;
        }

        displayPhotos(photos);

    } catch (error) {
        console.error("NASA API Error:", error);
        showError("Unable to load space photos. Please try again.");
    } finally {
        if (searchButton) {
            searchButton.disabled = false;
            searchButton.textContent = "Get Space Images";
        }
    }
}

function displayPhotos(photos) {
    gallery.innerHTML = "";

    photos.sort(function (a, b) {
        return new Date(b.date) - new Date(a.date);
    });

    photos.forEach(function (photo) {
        const card = document.createElement("div");
        card.className = "gallery-item";

        if (photo.media_type === "image" && photo.hdurl) {
            const image = document.createElement("img");

            image.src = photo.hdurl;
            image.alt = photo.title || "NASA space image";
            image.loading = "lazy";

            image.onerror = function () {
                image.style.display = "none";

                const errorText = document.createElement("p");
                errorText.textContent = "Image unavailable";
                errorText.className = "image-error";

                card.insertBefore(errorText, card.firstChild);
            };

            card.appendChild(image);
        } else {
            const placeholder = document.createElement("div");
            placeholder.className = "video-placeholder";

            const icon = document.createElement("span");
            icon.textContent = photo.media_type === "video" ? "🎥" : "🌌";

            const message = document.createElement("p");
            message.textContent =
                photo.media_type === "video" ? "NASA Video" : "Image Unavailable";

            placeholder.appendChild(icon);
            placeholder.appendChild(message);
            card.appendChild(placeholder);
        }

        const title = document.createElement("h3");
        title.textContent = photo.title || "Untitled Space Photo";

        const date = document.createElement("p");
        date.className = "photo-date";
        date.textContent = photo.date || "";

        const button = document.createElement("button");
        button.className = "view-button";
        button.textContent = "View Details";
        button.type = "button";

        button.addEventListener("click", function () {
            openModal(photo);
        });

        card.appendChild(title);
        card.appendChild(date);
        card.appendChild(button);

        gallery.appendChild(card);
    });
}

function showLoading() {
    gallery.innerHTML = "";

    const message = document.createElement("p");
    message.textContent = "Exploring the universe...";
    message.className = "loading-message";

    gallery.appendChild(message);
}

function showError(message) {
    gallery.innerHTML = "";

    const error = document.createElement("p");
    error.textContent = message;
    error.className = "error-message";

    gallery.appendChild(error);
}

function openModal(photo) {
    const modal = document.getElementById("photoModal");

    if (!modal) {
        console.error("The photoModal element is missing from your HTML.");
        return;
    }

    const title = document.getElementById("modalTitle");
    const date = document.getElementById("modalDate");
    const explanation = document.getElementById("modalExplanation");
    const image = document.getElementById("modalImage");

    if (title) title.textContent = photo.title || "NASA Space Photo";
    if (date) date.textContent = photo.date || "";
    if (explanation) {
        explanation.textContent = photo.explanation || "No explanation available.";
    }

    if (image) {
        if (photo.media_type === "image" && photo.hdurl) {
            image.src = photo.hdurl;
            image.alt = photo.title || "NASA Space Photo";
            image.style.display = "block";
        } else {
            image.removeAttribute("src");
            image.style.display = "none";
        }
    }

    modal.style.display = "flex";
}

function closeModal() {
    const modal = document.getElementById("photoModal");

    if (modal) {
        modal.style.display = "none";
    }
}

window.addEventListener("click", function (event) {
    const modal = document.getElementById("photoModal");

    if (modal && event.target === modal) {
        closeModal();
    }
});


const imageUpload = document.getElementById("imageUpload");

const detailInput = document.getElementById("detail");
const brightnessInput = document.getElementById("brightness");
const contrastInput = document.getElementById("contrast");
const dotSizeInput = document.getElementById("dotSize");

const detailValue = document.getElementById("detailValue");
const brightnessValue = document.getElementById("brightnessValue");
const contrastValue = document.getElementById("contrastValue");
const dotSizeValue = document.getElementById("dotSizeValue");

const resetBtn = document.getElementById("resetBtn");
const downloadBtn = document.getElementById("downloadBtn");

const artCanvas = document.getElementById("artCanvas");
const ctx = artCanvas.getContext("2d", { willReadFrequently: true });

const placeholder = document.getElementById("placeholder");
const statusText = document.getElementById("statusText");

const tempCanvas = document.createElement("canvas");
const tempCtx = tempCanvas.getContext("2d", {
    willReadFrequently: true
});

let currentImage = null;

// Upload image
imageUpload.addEventListener("change", function (event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        statusText.textContent = "Please select an image file.";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (e) {
        const image = new Image();

        image.onload = function () {
            currentImage = image;
            placeholder.style.display = "none";
            downloadBtn.disabled = false;
            renderHalftone();
        };

        image.onerror = function () {
            statusText.textContent = "Unable to load this image.";
        };

        image.src = e.target.result;
    };

    reader.readAsDataURL(file);
});

// Improved grayscale halftone rendering
function renderHalftone() {
    if (!currentImage) return;

    const maxDimension = 1400;

    const scale = Math.min(
        1,
        maxDimension / Math.max(
            currentImage.naturalWidth,
            currentImage.naturalHeight
        )
    );

    const width = Math.max(
        1,
        Math.round(currentImage.naturalWidth * scale)
    );

    const height = Math.max(
        1,
        Math.round(currentImage.naturalHeight * scale)
    );

    artCanvas.width = width;
    artCanvas.height = height;

    tempCanvas.width = width;
    tempCanvas.height = height;

    tempCtx.clearRect(0, 0, width, height);
    tempCtx.drawImage(currentImage, 0, 0, width, height);

    const imageData = tempCtx.getImageData(0, 0, width, height);
    const pixels = imageData.data;

    const detail = Number(detailInput.value);
    const brightness = Number(brightnessInput.value);
    const contrast = Number(contrastInput.value);
    const dotScale = Number(dotSizeInput.value) / 100;

    const cell = Math.max(2, width / detail);
    const radiusLimit = cell * 0.48;

    // Preserve the original grayscale image as the foundation.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // Draw fine halftone dots.
    for (let y = 0; y < height; y += cell) {
        for (let x = 0; x < width; x += cell) {

            const px = Math.min(width - 1, Math.floor(x + cell / 2));
            const py = Math.min(height - 1, Math.floor(y + cell / 2));

            const index = (py * width + px) * 4;

            const red = pixels[index];
            const green = pixels[index + 1];
            const blue = pixels[index + 2];

            let gray =
                0.299 * red +
                0.587 * green +
                0.114 * blue;

            gray = (gray - 128) * (contrast / 100) + 128 + brightness;
            gray = Math.max(0, Math.min(255, gray));

            // Smaller dots in highlights, larger dots in shadows.
            const darkness = 1 - gray / 255;
            const radius = darkness * radiusLimit * dotScale;

            if (radius < 0.25) continue;

            ctx.beginPath();
            ctx.arc(
                x + cell / 2,
                y + cell / 2,
                Math.min(radius, radiusLimit),
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "#111111";
            ctx.fill();
        }
    }

    statusText.textContent = "Your realistic halftone portrait is ready!";
}

// Slider labels and rendering
function updateSliderValues() {
    detailValue.textContent = detailInput.value;
    brightnessValue.textContent = brightnessInput.value;
    contrastValue.textContent = contrastInput.value;
    dotSizeValue.textContent = dotSizeInput.value + "%";
}

[
    detailInput,
    brightnessInput,
    contrastInput,
    dotSizeInput
].forEach(slider => {
    slider.addEventListener("input", () => {
        updateSliderValues();
        renderHalftone();
    });
});

// Reset
resetBtn.addEventListener("click", () => {
    detailInput.value = 160;
    brightnessInput.value = 0;
    contrastInput.value = 100;
    dotSizeInput.value = 75;

    updateSliderValues();
    renderHalftone();
});

// Download
downloadBtn.addEventListener("click", () => {
    if (!currentImage) return;

    const link = document.createElement("a");
    link.download = "ASCII-Vision-Realistic-Portrait.png";
    link.href = artCanvas.toDataURL("image/png");
    link.click();
});

// Initial values
detailInput.value = 160;
brightnessInput.value = 0;
contrastInput.value = 100;
dotSizeInput.value = 75;

updateSliderValues();

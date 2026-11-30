
document.addEventListener("DOMContentLoaded", function () {

    console.log("Immersa360 website loaded successfully!");

    const loadingIndicator = document.getElementById("loadingIndicator");
    const loadingMessage = document.getElementById("loadingMessage");
    const vrLoadingIndicator = document.getElementById("vrLoadingIndicator");
    const vrLoadingText = document.getElementById("vrLoadingText");
    const qualitySelector = document.getElementById("qualitySelector");
    const qualityStatus = document.getElementById("qualityStatus");
    const video = document.getElementById("video360");
    const startButton = document.getElementById("startVideo");
    const videoOverlay = document.getElementById("videoOverlay");
    const pauseButton = document.getElementById("pauseButton");
    const restartButton = document.getElementById("restartButton");
    const vrButton = document.getElementById("vrButton");
    const scene = document.querySelector("a-scene");
    const fullscreenButton = document.getElementById("fullscreenButton");
    const videoContainer = document.querySelector(".video-container");

    

    const hlsSource = "streaming/master.m3u8";
    let hls = null;

    // Map selector labels to actual video widths
    const qualityWidths = {
        360: 640,
        480: 854,
        720: 1280,
        1080: 1920,
        1440: 2560,
        2160: 3840
    };

    // Map actual video widths to display labels
    const qualityLabels = {
        640: "360p",
        854: "480p",
        1280: "720p",
        1920: "1080p",
        2560: "1440p",
        3840: "2160p"
    };

    // HLS Streaming Setup
    if (Hls.isSupported()) {

        hls = new Hls({
            startLevel: -1
        });

        hls.loadSource(hlsSource);
        hls.attachMedia(video);

        // Playlist successfully loaded
        hls.on(Hls.Events.MANIFEST_PARSED, function (event, data) {

            console.log("HLS playlist loaded successfully!");
            console.log("Adaptive streaming is ready.");

            console.table(data.levels.map((level, index) => ({
                index: index,
                resolution: `${level.width}x${level.height}`,
                bitrate: `${(level.bitrate / 1000000).toFixed(2)} Mbps`
            })));

            qualitySelector.disabled = false;
            qualityStatus.textContent = "Auto (selecting quality...)";

        });

        // Detect actual quality being played
        hls.on(Hls.Events.LEVEL_SWITCHED, function (event, data) {

            const level = hls.levels[data.level];

            if (!level) return;

            const resolution = qualityLabels[level.width]
                || `${level.width}x${level.height}`;

            if (qualitySelector.value === "auto") {

                qualityStatus.textContent = `Auto (${resolution})`;

            } else {

                qualityStatus.textContent = `Playing: ${resolution}`;

            }

            console.log("Current playback quality:", resolution);

        });

        // Quality selector
        qualitySelector.addEventListener("change", function () {

            if (!hls) return;

            const selectedQuality = qualitySelector.value;

            if (selectedQuality === "auto") {

                hls.currentLevel = -1;

                qualityStatus.textContent = "Auto (adjusting...)";

                console.log("Quality set to Auto");

            } else {

                const selectedWidth = qualityWidths[selectedQuality];

                const levelIndex = hls.levels.findIndex(
                    level => level.width === selectedWidth
                );

                if (levelIndex !== -1) {

                    qualityStatus.textContent =
                        `Switching to ${selectedQuality}p...`;

                    hls.currentLevel = levelIndex;

                    console.log(
                        "Quality changed to:",
                        selectedQuality + "p"
                    );

                } else {

                    console.error(
                        "Selected quality is unavailable:",
                        selectedQuality
                    );

                }

            }

        });

        // HLS error handling
        hls.on(Hls.Events.ERROR, function (event, data) {

            console.error("HLS error:", data);

            if (data.fatal) {
                console.error("Fatal streaming error:", data.type);
            }

        });

    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {

        // Native HLS fallback
        video.src = hlsSource;

        qualitySelector.disabled = true;
        qualityStatus.textContent = "Manual quality unavailable";

        console.log("Using native HLS playback.");

    } else {

        console.error("HLS is not supported by this browser.");

        alert("Your browser does not support HLS streaming.");

    }

    // Loading indicator controls
function showLoading(message) {

    loadingMessage.textContent = message;
    loadingIndicator.classList.add("active");

    if (scene && scene.is("vr-mode")) {

        vrLoadingText.setAttribute("value", message);
        vrLoadingIndicator.setAttribute("visible", true);

    }
}

function hideLoading() {

    loadingIndicator.classList.remove("active");

    vrLoadingIndicator.setAttribute("visible", false);

}

    
// Start video and enter VR mode
startButton.addEventListener("click", async function () {

    try {

        // Start video playback following the user's tap
        await video.play();

        videoOverlay.classList.add("hidden");
        pauseButton.disabled = false;
        restartButton.disabled = false;
        pauseButton.textContent = "⏸ Pause";

        console.log("360 video started successfully!");

        // Enter and exit normal fullscreen mode
fullscreenButton.addEventListener("click", async function () {

    try {
        if (!document.fullscreenElement) {

            if (videoContainer.requestFullscreen) {
                await videoContainer.requestFullscreen();

            } else if (videoContainer.webkitRequestFullscreen) {
                videoContainer.webkitRequestFullscreen();
            }

        } else {
            if (document.exitFullscreen) {
                await document.exitFullscreen();

            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            }
        }

    } catch (error) {
        console.error("Fullscreen error:", error);
    }

});

// Update button label when fullscreen changes
function updateFullscreenButton() {
    const isFullscreen =
        document.fullscreenElement ||
        document.webkitFullscreenElement;

    fullscreenButton.textContent = isFullscreen
        ? "✕ Exit Fullscreen"
        : "⛶ Fullscreen Mode";
}

document.addEventListener("fullscreenchange", updateFullscreenButton);
document.addEventListener("webkitfullscreenchange", updateFullscreenButton);

        // Enter VR mode
        if (scene.hasLoaded && !scene.is("vr-mode")) {

            try {

                await scene.enterVR();

                console.log("Entered VR mode successfully!");

            } catch (vrError) {

                console.error("Unable to enter VR mode:", vrError);

                console.log(
                    "Video is still playing in normal 360 mode."
                );

            }

        }

    } catch (error) {

        console.error("Video playback failed:", error);

        alert(
            "Unable to play the video. Please check the streaming files."
        );

    }




    
});


// Pause and Resume
pauseButton.addEventListener("click", async function () {

    if (video.paused) {

        try {

            await video.play();

            pauseButton.textContent = "⏸ Pause";

            console.log("Video resumed.");

        } catch (error) {

            console.error("Unable to resume video:", error);

        }

    } else {

        video.pause();

        pauseButton.textContent = "▶ Resume";

        console.log("Video paused.");

    }

});

// Restart video
restartButton.addEventListener("click", async function () {

    try {

        video.currentTime = 0;

        await video.play();

        pauseButton.textContent = "⏸ Pause";

        console.log("Video restarted.");

    } catch (error) {

        console.error("Unable to restart video:", error);

    }

});

// Update button when video ends
video.addEventListener("ended", function () {

    pauseButton.textContent = "▶ Replay";

});



    // Video error detection
    video.addEventListener("error", function () {

        console.error("Video loading error:", video.error);

    });


    // VR Mode Controls
    vrButton.addEventListener("click", async function () {

        try {

            if (!scene.hasLoaded) {

                console.log("A-Frame scene is still loading.");

                return;

            }

            if (scene.is("vr-mode")) {

                await scene.exitVR();

            } else {

                await scene.enterVR();

            }

        } catch (error) {

            console.error("Unable to enter VR mode:", error);

            alert(
                "VR mode is unavailable. Please check your browser, " +
                "device compatibility and HTTPS connection."
            );

        }

    });

    // Update button text when entering VR
scene.addEventListener("enter-vr", function () {

    vrButton.textContent = "Exit VR Mode";

    // Show indicator if video is already buffering
    if (loadingIndicator.classList.contains("active")) {

        vrLoadingText.setAttribute("value", loadingMessage.textContent);
        vrLoadingIndicator.setAttribute("visible", true);

    }

    console.log("Entered VR mode.");

});

scene.addEventListener("exit-vr", function () {

    vrButton.textContent = "Enter VR Mode";

    vrLoadingIndicator.setAttribute("visible", false);

    console.log("Exited VR mode.");

});

// Show loading when video data is being prepared
video.addEventListener("waiting", function () {
    if (!video.paused && !video.ended) {
        showLoading("Buffering... Please wait.");
    }
});

// Hide loading when playback can continue
video.addEventListener("playing", function () {
    hideLoading();
});

// Show loading when video starts seeking
video.addEventListener("seeking", function () {
    if (!video.paused) {
        showLoading("Loading...");
    }
});

// Hide loading when seeking is complete
video.addEventListener("seeked", function () {
    hideLoading();
});

// Hide loading when video is paused
video.addEventListener("pause", function () {
    hideLoading();
});

// Hide loading when video finishes
video.addEventListener("ended", function () {
    hideLoading();
});

});

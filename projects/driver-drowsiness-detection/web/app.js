
const video = document.querySelector("#video");
const placeholder = document.querySelector("#placeholder");
const startBtn = document.querySelector("#startBtn");
const stopBtn = document.querySelector("#stopBtn");
const cameraLabel = document.querySelector("#cameraLabel");
const cameraState = document.querySelector("#cameraState");
const statusOrb = document.querySelector("#statusOrb");
const statusTitle = document.querySelector("#statusTitle");
const statusCopy = document.querySelector("#statusCopy");
const timerLabel = document.querySelector("#timer");
const alertCountLabel = document.querySelector("#alertCount");
const modelStatus = document.querySelector("#modelStatus");
document.querySelector("#year").textContent = new Date().getFullYear();

const HOLD_MS = 1800;
const EYE_CLOSED_SCORE = 0.56;
const DETECTION_INTERVAL_MS = 90;

let landmarker = null;
let stream = null;
let animationFrame = null;
let running = false;
let session = 0;
let pendingModel = null;
let closedSince = null;
let alertedThisEpisode = false;
let alerts = 0;
let lastFrameAt = 0;
let lastVideoTime = -1;
let audioContext = null;

function updateText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

function setStatus(title, copy, mode = "normal") {
  updateText(statusTitle, title);
  updateText(statusCopy, copy);
  statusOrb.classList.toggle("alert", mode === "alert");
  updateText(cameraState, mode === "alert" ? "POSSIBLE PROLONGED EYE CLOSURE" : title.toUpperCase());
}

function resetClosure() {
  closedSince = null;
  alertedThisEpisode = false;
  updateText(timerLabel, "0.0s");
}

function getScore(categories, name) {
  const item = categories?.find((entry) => (entry.categoryName || entry.category_name) === name);
  return Number.isFinite(item?.score) && item.score >= 0 && item.score <= 1 ? item.score : null;
}

async function loadLandmarker() {
  if (landmarker) return landmarker;
  modelStatus.textContent = "Loading face landmark model…";
  const { FaceLandmarker, FilesetResolver } = await import(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs"
  );
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm"
  );
  const base = {
    modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
  };
  try {
    landmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: { ...base, delegate: "GPU" },
      runningMode: "VIDEO",
      numFaces: 1,
      outputFaceBlendshapes: true
    });
  } catch (gpuError) {
    landmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: { ...base, delegate: "CPU" },
      runningMode: "VIDEO",
      numFaces: 1,
      outputFaceBlendshapes: true
    });
  }
  modelStatus.textContent = "Model ready · processing on this device";
  return landmarker;
}

function playAlert() {
  if (!document.querySelector("#soundEnabled").checked) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioContext ||= new AudioContextClass();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, audioContext.currentTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.42);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.44);
  } catch (error) {
    console.warn("The browser could not play the alert sound.", error);
  }
}

function processFrame(now) {
  if (!running || !landmarker) return;
  if (lastFrameAt && now - lastFrameAt > 500) {
    resetClosure();
    lastFrameAt = 0;
    setStatus("Waiting for video", "The camera feed paused. Check your camera connection.");
  }
  if (!stream?.getVideoTracks()[0]?.muted && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
      video.currentTime !== lastVideoTime && now - lastFrameAt >= DETECTION_INTERVAL_MS) {
    lastVideoTime = video.currentTime;
    lastFrameAt = now;
    try {
      const result = landmarker.detectForVideo(video, now);
      const blendshapeCategories = result.faceBlendshapes?.[0]?.categories;

      if (!result.faceLandmarks?.length || !blendshapeCategories) {
        resetClosure();
        setStatus("Face not detected", "Move into the camera view and face the camera. Keep your eyes clearly visible.");
      } else {
        const left = getScore(blendshapeCategories, "eyeBlinkLeft");
        const right = getScore(blendshapeCategories, "eyeBlinkRight");
        const eyesClosed = left >= EYE_CLOSED_SCORE && right >= EYE_CLOSED_SCORE;

        if (left === null || right === null) {
          resetClosure();
          setStatus("Eye scores unavailable", "Keep both eyes visible and check the lighting.");
        } else if (eyesClosed) {
          closedSince ??= now;
          const elapsed = now - closedSince;
          updateText(timerLabel, (elapsed / 1000).toFixed(1) + "s");
          if (elapsed >= HOLD_MS) {
            if (!alertedThisEpisode) {
              alerts += 1;
              alertCountLabel.textContent = String(alerts);
              playAlert();
              alertedThisEpisode = true;
            }
            setStatus("Possible prolonged eye closure", "Your eyes appear closed for an extended period. This is only an advisory computer-vision result.", "alert");
          } else {
            setStatus("Eyes appear closed", "A short blink is normal. The timer resets when your eyes open.");
          }
        } else {
          resetClosure();
          setStatus("Eyes appear open", "Face detected. Keep your face visible and look naturally toward the camera.");
        }
      }
    } catch (error) {
      console.error(error);
      stopCamera();
      setStatus("Detection stopped", "The video frame could not be processed. Try starting the demo again.");
      releaseModel();
      modelStatus.textContent = "Detection error";
      return;
    }
  }
  animationFrame = requestAnimationFrame(processFrame);
}

async function startCamera() {
  if (startBtn.disabled || document.hidden) return;
  const current = ++session;
  stopBtn.disabled = false;
  if (document.activeElement === startBtn) stopBtn.focus({preventScroll:true});
  startBtn.disabled = true;
  startBtn.textContent = "Starting…";
  setStatus("Preparing camera", "Loading the face landmark model and requesting camera permission.");
  let stage = "support";
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Camera access is unavailable. Open this page using HTTPS in a supported browser.");
    }
    stage = "model";
    pendingModel ||= loadLandmarker().finally(() => { pendingModel = null; });
    await pendingModel;
    if (current !== session) return;
    stage = "camera";
    setStatus("Waiting for permission", "Allow camera access in your browser or press Stop to cancel.");
    const requested = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 540 } }
    });
    if (current !== session) {
      requested.getTracks().forEach(track => track.stop());
      return;
    }
    stream = requested;
    const track = stream.getVideoTracks()[0];
    track.addEventListener("mute", () => {
      if (current !== session) return;
      resetClosure();
      lastFrameAt = 0;
      setStatus("Camera paused", "Waiting for the camera to resume. You can stop the demo at any time.");
    });
    track.addEventListener("ended", () => {
      if (current !== session) return;
      stopCamera();
      setStatus("Camera disconnected", "Reconnect your camera and start the demo again.");
    }, { once: true });
    stage = "playback";
    video.srcObject = stream;
    await video.play();
    if (current !== session) return;
    placeholder.hidden = true;
    video.style.display = "block";
    alerts = 0;
    alertCountLabel.textContent = "0";
    lastVideoTime = -1;
    lastFrameAt = 0;
    running = true;
    resetClosure();
    cameraLabel.textContent = "Camera on";
    startBtn.textContent = "Camera running";
    stopBtn.disabled = false;
    setStatus("Camera ready", "Position your face in the frame. Detection starts automatically.");
    animationFrame = requestAnimationFrame(processFrame);
  } catch (error) {
    if (current !== session) return;
    console.error(error);
    stopCamera();
    const messages = {
      NotAllowedError: "Allow camera access for this site in your browser settings, then try again.",
      NotFoundError: "Connect a camera and try again.",
      NotReadableError: "Close other apps using the camera, then try again."
    };
    const message = stage === "model" ? "The face model could not load. Check your connection and try again."
      : stage === "support" ? error.message
      : stage === "playback" ? "The camera preview could not play. Retry in a supported browser."
      : messages[error?.name] || "Check your camera connection and browser permissions, then try again.";
    setStatus("Could not start", message);
    modelStatus.textContent = landmarker ? "Model ready" : "Model not loaded";
    startBtn.disabled = false;
    startBtn.textContent = "Try again";
    cameraLabel.textContent = "Camera off";
  }
}

function stopCamera() {
  session++;
  running = false;
  if (animationFrame !== null) cancelAnimationFrame(animationFrame);
  animationFrame = null;
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }
  video.pause();
  video.srcObject = null;
  video.style.display = "none";
  placeholder.hidden = false;
  cameraLabel.textContent = "Camera off";
  cameraState.textContent = "CAMERA STOPPED";
  startBtn.disabled = false;
  startBtn.textContent = "Start camera demo";
  if (document.activeElement === stopBtn && !document.hidden) startBtn.focus({preventScroll:true});
  stopBtn.disabled = true;
  resetClosure();
  setStatus("Camera stopped", "Your camera has been switched off. Start again when you are ready.");
}

startBtn.addEventListener("click", startCamera);
startBtn.disabled = false;
stopBtn.addEventListener("click", stopCamera);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && startBtn.disabled) stopCamera();
});

function releaseModel() {
  const model = landmarker;
  landmarker = null;
  modelStatus.textContent = "Model not loaded";
  model?.close();
}

window.addEventListener("pagehide", () => {
  stopCamera();
  releaseModel();
  pendingModel?.then(() => {
    if (document.hidden && !startBtn.disabled) releaseModel();
  }, () => {});
  audioContext?.close().catch(() => {});
  audioContext = null;
});

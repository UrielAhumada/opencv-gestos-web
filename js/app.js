const videoElement = document.getElementById("video");
const canvasElement = document.getElementById("output");
const canvasCtx = canvasElement.getContext("2d");

let eyeCount = 0, mouthCount = 0, eyebrowCount = 0;

// Estados previos
let prevEyeOpen = true;
let prevMouthOpen = false;
let prevBrowUp = false;

// Estabilidad (frames consecutivos)
let eyeStableFrames = 0;
let mouthStableFrames = 0;
let browStableFrames = 0;
const STABLE_THRESHOLD = 3; // nº mínimo de frames para confirmar un movimiento

// Distancia entre puntos
function distance(p1, p2) {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
}

function onResults(results) {
  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
  canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

  if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
    const landmarks = results.multiFaceLandmarks[0];

    // ---------- OJOS ----------
    let eyeTop = landmarks[159]; // párpado superior ojo izquierdo
    let eyeBot = landmarks[145]; // párpado inferior ojo izquierdo
    let eyeDist = distance(eyeTop, eyeBot);

    let eyesNowOpen = eyeDist > 0.03;

    if (eyesNowOpen !== prevEyeOpen) {
      eyeStableFrames++;
      if (eyeStableFrames >= STABLE_THRESHOLD) {
        if (prevEyeOpen && !eyesNowOpen) {
          eyeCount++;
          document.getElementById("eyeCount").textContent = eyeCount;
          sendData("eyes", eyeCount);
        }
        prevEyeOpen = eyesNowOpen;
        eyeStableFrames = 0;
      }
    } else {
      eyeStableFrames = 0;
    }

    // ---------- BOCA ----------
    let mouthTop = landmarks[13];
    let mouthBot = landmarks[14];
    let mouthDist = distance(mouthTop, mouthBot);

    let mouthNowOpen = mouthDist > 0.05;

    if (mouthNowOpen !== prevMouthOpen) {
      mouthStableFrames++;
      if (mouthStableFrames >= STABLE_THRESHOLD) {
        if (!prevMouthOpen && mouthNowOpen) {
          mouthCount++;
          document.getElementById("mouthCount").textContent = mouthCount;
          sendData("mouth", mouthCount);
        }
        prevMouthOpen = mouthNowOpen;
        mouthStableFrames = 0;
      }
    } else {
      mouthStableFrames = 0;
    }

    // ---------- CEJAS ----------
    let brow = landmarks[70];  // ceja izquierda
    let eye = landmarks[159];  // ojo izquierdo
    let browDist = distance(brow, eye);

    let browNowUp = browDist > 0.07;

    if (browNowUp !== prevBrowUp) {
      browStableFrames++;
      if (browStableFrames >= STABLE_THRESHOLD) {
        if (!prevBrowUp && browNowUp) {
          eyebrowCount++;
          document.getElementById("eyebrowCount").textContent = eyebrowCount;
          sendData("eyebrows", eyebrowCount);
        }
        prevBrowUp = browNowUp;
        browStableFrames = 0;
      }
    } else {
      browStableFrames = 0;
    }
  }

  canvasCtx.restore();
}

// Configuración FaceMesh
const faceMesh = new FaceMesh({
  locateFile: (file) =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
});
faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: true,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
});
faceMesh.onResults(onResults);

// Cámara
const camera = new Camera(videoElement, {
  onFrame: async () => {
    await faceMesh.send({ image: videoElement });
  },
  width: 640,
  height: 480,
});
camera.start();
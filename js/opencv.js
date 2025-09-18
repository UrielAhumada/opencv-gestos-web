let cvReady = false;

document.addEventListener("DOMContentLoaded", () => {
  if (cv && cv.FS) {
    cv['onRuntimeInitialized'] = () => {
      console.log("OpenCV.js está listo 🚀");
      cvReady = true;

      // Cargamos HaarCascade en memoria virtual de OpenCV
      loadCascade("models/haarcascade_frontalface_default.xml", "face.xml");
      loadCascade("models/haarcascade_eye.xml", "eye.xml");
      loadCascade("models/haarcascade_smile.xml", "smile.xml");

      startOpenCVCamera();
    };
  }
});

// Función para cargar los archivos cascade en FS de OpenCV
async function loadCascade(url, filename) {
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  cv.FS_createDataFile("/", filename, new Uint8Array(buffer), true, false);
}

// Detección en cada frame
function processWithOpenCV(video, canvas) {
  let src = new cv.Mat(video.height, video.width, cv.CV_8UC4);
  let gray = new cv.Mat(video.height, video.width, cv.CV_8UC1);
  let cap = new cv.VideoCapture(video);
  let faces = new cv.RectVector();
  let eyes = new cv.RectVector();
  let smiles = new cv.RectVector();

  let faceCascade = new cv.CascadeClassifier();
  faceCascade.load("face.xml");
  let eyeCascade = new cv.CascadeClassifier();
  eyeCascade.load("eye.xml");
  let smileCascade = new cv.CascadeClassifier();
  smileCascade.load("smile.xml");

  const ctx = canvas.getContext("2d");

  function detect() {
    cap.read(src);
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);

    // Detectar caras
    faceCascade.detectMultiScale(gray, faces, 1.3, 5);

    // 👇 Dibuja frame original en canvas de OpenCV
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    for (let i = 0; i < faces.size(); i++) {
      let face = faces.get(i);
      ctx.strokeStyle = "red";
      ctx.lineWidth = 2;
      ctx.strokeRect(face.x, face.y, face.width, face.height);

      // ROI cara
      let roiGray = gray.roi(face);

      // Ojos
      eyeCascade.detectMultiScale(roiGray, eyes, 1.1, 3);
      for (let j = 0; j < eyes.size(); j++) {
        let eye = eyes.get(j);
        ctx.strokeStyle = "blue";
        ctx.strokeRect(face.x + eye.x, face.y + eye.y, eye.width, eye.height);
      }

      // Sonrisa
      smileCascade.detectMultiScale(roiGray, smiles, 1.7, 20);
      for (let k = 0; k < smiles.size(); k++) {
        let smile = smiles.get(k);
        ctx.strokeStyle = "green";
        ctx.strokeRect(face.x + smile.x, face.y + smile.y, smile.width, smile.height);
      }

      roiGray.delete();
    }

    requestAnimationFrame(detect);
  }

  detect();
}

// Inicia la cámara para OpenCV
function startOpenCVCamera() {
  const video = document.getElementById("video");
  const canvas = document.getElementById("opencvCanvas"); // 👈 ahora usa canvas separado

  if (navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
      video.srcObject = stream;
      video.onloadedmetadata = () => {
        processWithOpenCV(video, canvas);
      };
    });
  }
}

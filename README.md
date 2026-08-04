<div align="center">

# 👁️ Detección de Gestos Faciales en Tiempo Real

### Aplicación web para detectar parpadeos, aperturas de boca y movimientos de cejas utilizando MediaPipe Face Mesh y OpenCV.js.

[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/es/docs/Web/JavaScript)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Face_Mesh-0097A7?style=for-the-badge)](https://developers.google.com/mediapipe)
[![OpenCV](https://img.shields.io/badge/OpenCV.js-4.x-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)](https://docs.opencv.org/4.x/d5/d10/tutorial_js_root.html)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)

</div>

---

## 📖 Descripción

Esta aplicación web procesa video en tiempo real desde la cámara del usuario para identificar determinados movimientos faciales.

El sistema utiliza **MediaPipe Face Mesh** para localizar puntos de referencia del rostro y calcular distancias entre ellos. A partir de estas mediciones, detecta y contabiliza:

- Parpadeos.
- Aperturas de boca.
- Elevaciones de cejas.

Los eventos detectados pueden enviarse a una API REST para su almacenamiento o posterior procesamiento.

El repositorio también incluye un módulo experimental con **OpenCV.js y clasificadores Haar Cascade** para reconocer rostros, ojos y sonrisas.

---

## ✨ Funcionalidades

- Acceso a la cámara desde el navegador.
- Procesamiento de video en tiempo real.
- Detección de un rostro mediante MediaPipe Face Mesh.
- Conteo de parpadeos.
- Conteo de aperturas de boca.
- Conteo de elevaciones de cejas.
- Filtrado de movimientos mediante frames consecutivos.
- Actualización dinámica de los contadores en la interfaz.
- Envío de eventos detectados a una API REST.
- Interfaz responsiva con Bootstrap.
- Módulo experimental de detección mediante OpenCV.js.

---
<!--
## 🖥️ Vista de la aplicación

![Aplicación de detección facial](docs/screenshots/deteccion-facial.png)

```markdown
![Demostración](docs/screenshots/demostracion.gif)
```

---
-->
## 🛠️ Tecnologías utilizadas

### Frontend

- HTML5
- CSS3
- JavaScript
- Bootstrap 5

### Visión por computadora

- MediaPipe Face Mesh
- OpenCV.js
- Haar Cascade Classifiers
- Canvas API
- MediaDevices API

### Comunicación

- Fetch API
- API REST
- Formato JSON

### Herramientas

- Git
- GitHub
- Visual Studio Code

---

## 🧠 Funcionamiento de la detección

MediaPipe Face Mesh proporciona puntos normalizados del rostro. La aplicación calcula la distancia euclidiana entre puntos específicos para determinar si existe un movimiento facial.

La función utilizada es:

```javascript
function distance(p1, p2) {
  return Math.sqrt(
    (p1.x - p2.x) ** 2 +
    (p1.y - p2.y) ** 2
  );
}
```

### Parpadeo

Se mide la distancia entre el párpado superior e inferior del ojo izquierdo:

```javascript
const eyeTop = landmarks[159];
const eyeBottom = landmarks[145];
const eyeDistance = distance(eyeTop, eyeBottom);
```

El ojo se considera abierto cuando la distancia supera el umbral configurado.

```javascript
const EYE_THRESHOLD = 0.03;
```

### Apertura de boca

Se mide la distancia entre el labio superior e inferior:

```javascript
const mouthTop = landmarks[13];
const mouthBottom = landmarks[14];
const mouthDistance = distance(mouthTop, mouthBottom);
```

```javascript
const MOUTH_THRESHOLD = 0.05;
```

### Elevación de cejas

Se calcula la distancia entre un punto de la ceja y un punto cercano al ojo:

```javascript
const eyebrow = landmarks[70];
const eye = landmarks[159];
const eyebrowDistance = distance(eyebrow, eye);
```

```javascript
const EYEBROW_THRESHOLD = 0.07;
```

---

## 🎯 Estabilización de movimientos

Para reducir falsos positivos, un cambio debe mantenerse durante varios frames consecutivos antes de ser registrado.

```javascript
const STABLE_THRESHOLD = 3;
```

Este mecanismo evita incrementar los contadores debido a variaciones pequeñas, ruido de la cámara o movimientos involuntarios.

```mermaid
flowchart TD
    A[Captura de video] --> B[MediaPipe Face Mesh]
    B --> C[Obtención de landmarks]
    C --> D[Cálculo de distancias]
    D --> E{¿Supera el umbral?}
    E -->|No| F[Reiniciar estabilidad]
    E -->|Sí| G[Contar frames consecutivos]
    G --> H{¿Movimiento confirmado?}
    H -->|No| A
    H -->|Sí| I[Actualizar contador]
    I --> J[Enviar evento a la API]
    J --> A
```

---

## 📂 Estructura del proyecto

```text
opencv-gestos-web/
│
├── css/
│   └── style.css
│
├── js/
│   ├── api.js
│   ├── app.js
│   └── opencv.js
│
├── models/
│   ├── haarcascade_eye.xml
│   ├── haarcascade_frontalface_default.xml
│   └── haarcascade_smile.xml
│
├── docs/
│   └── screenshots/
│       ├── deteccion-facial.png
│       └── demostracion.gif
│
├── index.html
└── README.md
```

---

## 🏗️ Arquitectura

La aplicación se divide en tres módulos principales:

### `app.js`

Responsable de:

- Configurar MediaPipe Face Mesh.
- Acceder a la cámara.
- Procesar los landmarks faciales.
- Detectar movimientos.
- Actualizar los contadores.
- Dibujar el video procesado sobre el canvas.

### `api.js`

Responsable de enviar los movimientos detectados al servidor.

```javascript
async function sendData(type, value) {
  await fetch("http://localhost:3000/api/movimientos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      tipo: type,
      valor: value,
      timestamp: new Date().toISOString()
    })
  });
}
```

### `opencv.js`

Módulo experimental encargado de:

- Cargar OpenCV.js.
- Registrar clasificadores Haar Cascade.
- Detectar rostros.
- Detectar ojos.
- Detectar sonrisas.
- Dibujar rectángulos sobre las regiones detectadas.

---

## 📡 Eventos enviados a la API

La aplicación envía solicitudes `POST` con una estructura similar a la siguiente:

```json
{
  "tipo": "eyes",
  "valor": 5,
  "timestamp": "2026-08-04T20:00:00.000Z"
}
```

Valores disponibles para `tipo`:

| Valor | Evento |
|---|---|
| `eyes` | Parpadeo detectado |
| `mouth` | Apertura de boca |
| `eyebrows` | Elevación de cejas |

---

## ⚙️ Configuración de la API

La URL se encuentra en:

```text
js/api.js
```

```javascript
const API_URL = "http://localhost:3000/api/movimientos";
```

Actualmente la URL se encuentra escrita directamente dentro de la función `sendData`.

En una futura versión se recomienda definirla como constante:

```javascript
const API_URL = "http://localhost:3000/api/movimientos";
```

Si el backend no se encuentra disponible, la detección continuará funcionando, pero los eventos no podrán almacenarse.

---

## 🚀 Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/UrielAhumada/opencv-gestos-web.git
```

### 2. Entrar al proyecto

```bash
cd opencv-gestos-web
```

### 3. Ejecutar un servidor local

El acceso a la cámara normalmente requiere un entorno seguro, como `localhost` o HTTPS.

Con Python:

```bash
python -m http.server 5500
```

Después abre:

```text
http://localhost:5500
```

También puedes utilizar la extensión **Live Server** de Visual Studio Code.

### 4. Autorizar la cámara

Al abrir la aplicación, el navegador solicitará permiso para utilizar la cámara.

Selecciona **Permitir**.

---

## 🌐 Dependencias externas

Las bibliotecas se cargan mediante CDN:

```html
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js"></script>
<script async src="https://docs.opencv.org/4.x/opencv.js"></script>
```

Por este motivo, se requiere conexión a Internet para ejecutar la aplicación.

---

## ⚠️ Estado del módulo OpenCV.js

La detección principal de gestos funciona mediante **MediaPipe Face Mesh**.

El módulo `opencv.js` se encuentra en fase experimental y requiere algunos ajustes antes de utilizarse junto con el procesamiento principal.

Actualmente busca un canvas con el identificador:

```javascript
document.getElementById("opencvCanvas");
```

Para habilitarlo, se debe agregar al HTML:

```html
<canvas
  id="opencvCanvas"
  width="640"
  height="480">
</canvas>
```

También se recomienda evitar solicitar una segunda transmisión de cámara, ya que MediaPipe ya utiliza el elemento `video`.

Una opción más limpia sería reutilizar el mismo flujo de video para ambos módulos.

---

## 🔐 Privacidad

El procesamiento facial se realiza localmente en el navegador.

La aplicación no envía imágenes ni video al servidor. Solamente puede enviar el tipo de movimiento detectado, su contador y la fecha del evento.

No obstante, si se modifica el proyecto para almacenar datos biométricos, fotografías o video, será necesario implementar medidas adicionales de privacidad, consentimiento y protección de datos.

---

## 🚧 Posibles mejoras

- Separar los umbrales en un archivo de configuración.
- Permitir que el usuario calibre los umbrales.
- Detectar ambos ojos en lugar de utilizar únicamente el izquierdo.
- Calcular proporciones relativas al tamaño del rostro.
- Mostrar mensajes visuales de detección.
- Agregar un botón para iniciar y detener la cámara.
- Mostrar el estado de conexión con la API.
- Implementar manejo visual de errores.
- Evitar una segunda solicitud de cámara en OpenCV.js.
- Agregar un canvas independiente para OpenCV.
- Migrar el proyecto a React y TypeScript.
- Añadir pruebas automatizadas.
- Desarrollar un backend con Node.js y una base de datos.
- Crear un panel de estadísticas.
- Desplegar la aplicación mediante HTTPS.
- Agregar detección de más gestos.
- Mejorar accesibilidad y navegación por teclado.

---

## 🎯 Aprendizajes

Durante el desarrollo de este proyecto se reforzaron conocimientos relacionados con:

- Procesamiento de video desde el navegador.
- Visión por computadora.
- Uso de landmarks faciales.
- Integración de MediaPipe Face Mesh.
- Uso básico de OpenCV.js.
- Cálculo de distancias entre coordenadas.
- Manejo de estados y transiciones.
- Prevención de falsos positivos mediante estabilidad temporal.
- Programación asíncrona.
- Consumo de APIs REST.
- Manipulación del DOM.
- Renderizado con Canvas API.

---

## 👨‍💻 Autor

**Uriel Ahumada Huerta**

- GitHub: [@UrielAhumada](https://github.com/UrielAhumada)
- LinkedIn: [Uriel Ahumada Huerta](https://www.linkedin.com/in/uriel-ahumada-huerta-362b96380/)
- Correo: [urielahumadahuerta@gmail.com](mailto:urielahumadahuerta@gmail.com)

---

<div align="center">

Proyecto de visión por computadora desarrollado para experimentar con la detección de movimientos faciales en aplicaciones web.

</div>

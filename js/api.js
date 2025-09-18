// Función genérica para enviar datos al servidor
async function sendData(type, value) {
  try {
    const response = await fetch("http://localhost:3000/api/movimientos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tipo: type,   // "eyes" | "mouth" | "eyebrows"
        valor: value, // contador actualizado
        timestamp: new Date().toISOString()
      }),
    });

    if (!response.ok) {
      console.error("Error en la API:", response.status);
    } else {
      console.log(`Dato enviado: ${type} = ${value}`);
    }
  } catch (err) {
    console.error("Error de red:", err);
  }
}

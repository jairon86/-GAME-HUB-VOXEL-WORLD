# NOVA AI

Interfaz de asistente de inteligencia artificial conectada a la API de Groq (Groq).

## Funciones
- Interfaz oscura responsive, pensada para móvil y escritorio.
- Chats nuevos, historial local, búsqueda y eliminación de conversaciones.
- Streaming de respuestas desde Groq.
- Selector de modelo Groq y modelo configurable.
- Instrucciones de sistema personalizadas.
- Formato de respuestas, listas y bloques de código con copia.
- La clave API solo vive en la memoria de la pestaña; no se escribe en el repositorio ni en el historial.

## Conectar Groq
1. Abre NOVA y pulsa Configuración.
2. Introduce tu clave API de Groq.
3. Elige el modelo disponible en tu cuenta (el valor inicial es editable).
4. Guarda y empieza un chat.

La aplicación usa el endpoint compatible con OpenAI de Groq: `https://api.groq.com/openai/v1/chat/completions`.

## Seguridad importante
Esta versión conecta directamente desde el navegador. La clave no se guarda en localStorage ni en el repositorio, pero una aplicación web pública no puede ocultar una clave que se usa desde el cliente. Úsala solo en tu dispositivo de confianza y no compartas la clave. Para una app multiusuario o pública, mueve la llamada a un backend/función serverless y guarda la clave como secreto del servidor.

## Publicación
GitHub Actions valida `app.js` y publica el sitio en GitHub Pages.

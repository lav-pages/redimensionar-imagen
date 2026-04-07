# Plan: Redimensionar Imagen Online

## Objetivo
Permitir subir una imagen, definir ancho/alto y descargarla redimensionada.

## Alcance MVP (una sola página)
- Carga de imagen (drag & drop + selector).
- Inputs de ancho y alto.
- Opción mantener proporción.
- Vista previa y botón descargar.

## Flujo de usuario (1 paso)
1. Usuario sube imagen y define tamaño.
2. Descarga versión redimensionada.

## Requisitos funcionales
- Soportar JPG y PNG en MVP.
- Mantener proporción cuando esté activado.
- Previsualización antes de descargar.

## Requisitos no funcionales
- Procesamiento local en cliente.
- Respuesta rápida para imágenes comunes.
- UX clara en móvil y escritorio.

## Implementación sugerida
- Cargar imagen en `ImageBitmap` o `Image`.
- Render en `canvas` con nuevo tamaño.
- Exportar con `canvas.toBlob`.
- Validar dimensiones mínimas/máximas.

## Criterios de aceptación
- La imagen descargada coincide con tamaño indicado.
- Mantener proporción evita deformación.
- Archivos inválidos muestran error claro.

## Tareas de ejecución
1. Crear UI de carga y dimensiones.
2. Implementar lógica de escala.
3. Agregar vista previa.
4. Integrar descarga.
5. Probar imágenes verticales/horizontales.


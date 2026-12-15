# RoboBloques

RoboBloques es una plataforma educativa interactiva para aprender programación mediante bloques visuales. La experiencia combina misiones guiadas, una ambientación inspirada en Chiapas y un laboratorio creativo donde se puede construir secuencias de acciones.

Funciona como una aplicación web estática: no requiere instalación de paquetes ni compilación.

## Funcionalidades

- **Inicio:** presenta la propuesta educativa y permite acceder al curso o al laboratorio.
- **Curso guiado:** ofrece misiones por módulos con objetivos, estrellas, personajes, pistas y revisión del progreso.
- **Laboratorio creativo:** permite seleccionar personajes, crear secuencias con bloques visuales y ejecutar simulaciones.
- **Bloques disponibles:** movimiento, retroceso, giros, pausa, bucles, dibujo y mensajes.
- **Recorrido adaptable:** el laboratorio se desbloquea conforme avanza el usuario en el curso.
- **Diseño responsive:** cuenta con controles y recorridos adaptados a escritorio y dispositivos móviles.

El progreso del curso, los programas guardados y el estado de los recorridos de ayuda se almacenan en `localStorage` del navegador.

## Estructura del proyecto

```text
.
├── index.html                  # Página de inicio
├── curso.html                  # Curso guiado y misiones
├── sandbox.html                # Laboratorio creativo
├── css/
│   └── styles.css              # Estilos y diseño responsive
├── js/
│   ├── app.js                  # Lógica del curso y del laboratorio
│   ├── welcome.js              # Recorrido de bienvenida
│   ├── laboratory-lock.js      # Desbloqueo del laboratorio
│   ├── laboratory-tour.js      # Recorrido del laboratorio
│   └── mobile-tour-layout.js   # Adaptación de recorridos móviles
└── Recursos/                   # Imágenes, personajes y escenas
```

## Ejecutar localmente

La opción más sencilla es iniciar un servidor HTTP desde la raíz del proyecto:

```bash
python3 -m http.server 8000
```

Después abre <http://localhost:8000> en el navegador.

También puedes publicar los archivos con cualquier servidor estático, como GitHub Pages.

## Uso

1. Abre la página de inicio.
2. Selecciona un personaje y comienza el curso guiado.
3. Resuelve las misiones usando los bloques disponibles.
4. Completa los módulos necesarios para desbloquear el laboratorio.
5. Combina personajes y acciones para crear recorridos propios.

Para reiniciar el progreso desde el curso, usa el botón **Reiniciar progreso**.

## Tecnologías

- HTML5
- CSS3
- JavaScript sin dependencias
- SVG y recursos gráficos locales
- `localStorage` del navegador

## Requisitos

- Navegador web moderno con JavaScript habilitado.
- No se necesitan dependencias externas ni herramientas de compilación.

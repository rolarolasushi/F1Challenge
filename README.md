# F1 Challenge — React Native (Expo)

App de consulta de equipos, pilotos, búsqueda por temporada y gráficos del **top 5** de pilotos y constructores usando la API pública [f1api.dev](https://f1api.dev/es).

## Requisitos

- Node.js 18+
- Para iOS: Xcode (macOS) o dispositivo con **Expo Go**
- Para Android: Android Studio / emulador o **Expo Go**

## Instalación

```bash
npm install
```

## Ejecutar

```bash
npm start
```

Luego escaneá el QR con Expo Go o pulsá `i` (iOS) / `a` (Android) en la terminal.

Otros atajos:

```bash
npm run ios
npm run android
```

## Funcionalidad

| Pantalla | Descripción |
|----------|-------------|
| **Equipos** | Lista de equipos de la temporada actual (`/api/current/teams`). Tap para ver pilotos del equipo (`/api/current/teams/{id}/drivers`). |
| **Buscar pilotos** | Año + filtros opcionales de nombre/apellido (mínimo **4 caracteres** para aplicar cada filtro). Lista pilotos de `/api/{year}/drivers` con enlace a Wikipedia. |
| **Clasificación** | Top **5** pilotos y constructores por año (`/api/{year}/drivers-championship` y `constructors-championship`). |

## API

Base: `https://f1api.dev/api` — documentación en [f1api.dev/docs](https://f1api.dev/docs).

## Entrega

Clonar el repo, `npm install`, `npm start`. No se requieren variables de entorno.

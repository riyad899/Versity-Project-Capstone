# Comprehensive Technical Documentation: Driver Trips, Live Location Sharing, Traffic Conditions & Alternative Routes

> **Document Version:** 1.0.0  
> **Target System:** Campus Transit Operations System (`CampusMove`)  
> **Workspace Paths:** `Server/` (Node.js/Express/MongoDB) & `Clint/` (React/Vite/TailwindCSS/Leaflet/Google Maps)  
> **Scope:** Complete implementation breakdown of:
> 1. **Feature 1:** Drivers can start and stop their assigned trips and share the current bus location with the system.
> 2. **Feature 2:** System can use map and traffic information to display traffic conditions and suggest alternative routes when necessary.

---

## Table of Contents
1. [Executive Overview & Capabilities](#1-executive-overview--capabilities)
2. [Master File Inventory](#2-master-file-inventory)
3. [Database Schemas & Data Models](#3-database-schemas--data-models)
4. [Complete API Reference & JSON Payloads](#4-complete-api-reference--json-payloads)
5. [Backend Architecture & Line-by-Line Code Analysis](#5-backend-architecture--line-by-line-code-analysis)
   - [5.1 Trip Module](#51-trip-module)
   - [5.2 Traffic & Alternative Routes Module](#52-traffic--alternative-routes-module)
6. [Frontend Architecture & Component Breakdown](#6-frontend-architecture--component-breakdown)
   - [6.1 Driver Live Trip Management (`DriverLiveTripTab.jsx`)](#61-driver-live-trip-management)
   - [6.2 Traffic & Alternatives Panel (`TrafficAndAlternativesPanel.jsx`)](#62-traffic--alternatives-panel)
   - [6.3 Dual-Engine Map Visualization (`GoogleMapView.jsx`)](#63-dual-engine-map-visualization)
   - [6.4 Real-Time Passenger & Fleet Tracking (`LiveFleetTracker.jsx` & `ActiveBusesMap.jsx`)](#64-real-time-passenger--fleet-tracking)
7. [Algorithmic Heuristics & External Integrations](#7-algorithmic-heuristics--external-integrations)
8. [Error Handling, Fallbacks & Edge Cases](#8-error-handling-fallbacks--edge-cases)
9. [Step-by-Step Testing & Verification Guide](#9-step-by-step-testing--verification-guide)

---

## 1. Executive Overview & Capabilities

### Feature 1: Driver Trip Operations & Real-Time Location Sharing
- **Pre-trip Verification:** Validates that the logged-in driver is assigned to a bus and that the bus is linked to an active transit route.
- **Trip Lifecycle:** The driver transitions the bus into `on_trip` status with a single click. A new `Trip` document is initialized in MongoDB with a unique tracking ID, timestamp, and initial route coordinates.
- **GPS Broadcasting & Telemetry:**
  - **Auto-Share GPS:** Uses the HTML5 `navigator.geolocation.watchPosition` API to stream live latitude, longitude, speed (km/h), and heading bearing to the server.
  - **IP Fallback:** If browser geolocation permissions are denied, an automated IP geolocation fallback (`ipwho.is`) ensures position synchronization without halting operations.
  - **Manual Simulation:** Provides fast-forward waypoint navigation controls for testing driver movement along designated stops.
- **Trip Completion:** Trip termination records an `endTime`, computes total transit duration, aggregates distance traveled, accepts driver transit remarks, and resets the bus status to `idle`.

### Feature 2: Traffic Condition Monitoring & Alternative Route Suggestions
- **Dynamic Traffic Heuristics:**
  - Integrates time-of-day peak congestion models for campus corridors (Dhaka morning peak 08:00–10:00, afternoon 13:00–14:00, evening 17:00–20:00).
  - Evaluates real-time bus telemetry: speeds below $15\text{ km/h}$ indicate heavy traffic, $15\text{--}28\text{ km/h}$ indicate moderate traffic, and $\ge 28\text{ km/h}$ denote smooth flow.
  - Driver incident reporting: Drivers and managers can submit live road status overrides (`clear`, `moderate`, `heavy`) that immediately recalculate ETAs for all connected clients.
- **Segmented Road Visualizations:** Routes are decomposed into polyline segments color-coded by congestion level: 🟢 Green (Clear), 🟡 Amber (Moderate), and 🔴 Red (Heavy Congestion).
- **Alternative Bypass Corridors:**
  - Queries OSRM (Open Source Routing Machine) for real-world alternative driving geometries avoiding congested waypoints.
  - Generates outer bypass ring suggestions if road routing is constrained.
  - Calculates time savings (e.g., *“Saves ~12 mins by bypassing Mirpur 10 corridor”*).
  - Allows drivers and fleet managers to toggle alternative overlays directly on the map.

---

## 2. Master File Inventory

### Backend Files (`Server/`)
| File Path | Description / Role |
| :--- | :--- |
| [`Server/src/schema/trip.schema.js`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Server/src/schema/trip.schema.js) | Mongoose schema for trip states, coordinates, telemetry history, and completion remarks. |
| [`Server/src/schema/bus.schema.js`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Server/src/schema/bus.schema.js) | Bus model containing `tripStatus` (`idle` \| `on_trip`), `currentTrip`, and `currentLocation`. |
| [`Server/src/schema/route.schema.js`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Server/src/schema/route.schema.js) | Route model with `startCoordinates`, `endCoordinates`, and ordered `stopCoordinates`. |
| [`Server/src/app/module/Trip/trip.validation.js`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Server/src/app/module/Trip/trip.validation.js) | Zod validation schemas for starting trips, updating GPS telemetry, and stopping trips. |
| [`Server/src/app/module/Trip/trip.service.js`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Server/src/app/module/Trip/trip.service.js) | Core business logic for trips, bearing/speed derivation, distance calculation, and map feeds. |
| [`Server/src/app/module/Trip/trip.controller.js`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Server/src/app/module/Trip/trip.controller.js) | Express HTTP controller handling requests, passing parameters, and formatting standard JSON responses. |
| [`Server/src/app/module/Trip/trip.route.js`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Server/src/app/module/Trip/trip.route.js) | Express route declarations mounted at `/api/v1/trips` with role-based auth (`checkAuth`). |
| [`Server/src/app/module/Traffic/traffic.service.js`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Server/src/app/module/Traffic/traffic.service.js) | OSRM routing engine, congestion scoring, segment coloring, and alternative bypass generation. |
| [`Server/src/app/module/Traffic/traffic.controller.js`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Server/src/app/module/Traffic/traffic.controller.js) | Controller exposing traffic overview, route traffic analysis, and driver incident reporting. |
| [`Server/src/app/module/Traffic/traffic.route.js`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Server/src/app/module/Traffic/traffic.route.js) | Express router mounted at `/api/v1/traffic` with Zod validation and auth guards. |
| [`Server/src/app/routes/index.js`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Server/src/app/routes/index.js) | Central router aggregating and mounting `TripRoutes` and `TrafficRoutes`. |

### Frontend Files (`Clint/`)
| File Path | Description / Role |
| :--- | :--- |
| [`Clint/src/Pages/Driver/components/DriverLiveTripTab.jsx`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Clint/src/Pages/Driver/components/DriverLiveTripTab.jsx) | Driver UI for starting trips, streaming GPS, viewing telemetry, reporting traffic, and stopping trips. |
| [`Clint/src/Pages/Driver/components/DriverTripHistoryTab.jsx`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Clint/src/Pages/Driver/components/DriverTripHistoryTab.jsx) | Historical logs of completed trips with timestamps, routes, and duration summaries. |
| [`Clint/src/Pages/Driver/DriverDashboard.jsx`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Clint/src/Pages/Driver/DriverDashboard.jsx) | Tabbed driver hub linking Live Trip operations, Fleet details, and trip archives. |
| [`Clint/src/Components/Map/TrafficAndAlternativesPanel.jsx`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Clint/src/Components/Map/TrafficAndAlternativesPanel.jsx) | Widget rendering traffic congestion cards, delay estimates, driver reporting buttons, and bypass routes. |
| [`Clint/src/Components/Map/GoogleMapView.jsx`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Clint/src/Components/Map/GoogleMapView.jsx) | Dual-engine interactive map (Leaflet OpenStreetMap + Google Maps) rendering live bus pins, pulsing halos, and traffic polylines. |
| [`Clint/src/Components/Map/LiveFleetTracker.jsx`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Clint/src/Components/Map/LiveFleetTracker.jsx) | Real-time passenger & manager dashboard displaying moving buses, ETA, route paths, and alternative bypasses. |
| [`Clint/src/Components/Map/ActiveBusesMap.jsx`](file:///Users/riyadussalehin/Desktop/versity%20Proejct/Clint/src/Components/Map/ActiveBusesMap.jsx) | Interactive fleet map showing buses on duty, stops, and live GPS positions. |

---

## 3. Database Schemas & Data Models

### 3.1 Trip Schema (`Server/src/schema/trip.schema.js`)
Defines the state of each journey, driver telemetry history, and route linkages:

```javascript
import mongoose from 'mongoose';

const { Schema, model } = mongoose;

export const tripSchema = new Schema(
  {
    bus: {
      type: Schema.Types.ObjectId,
      ref: 'Bus',
      required: [true, 'Bus reference is required'],
    },
    driver: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Driver reference is required'],
    },
    route: {
      type: Schema.Types.ObjectId,
      ref: 'Route',
      required: [true, 'Route reference is required'],
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'cancelled'],
      default: 'in_progress',
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
      default: null,
    },
    currentLocation: {
      latitude: { type: Number, default: 23.8103 },
      longitude: { type: Number, default: 90.4125 },
      heading: { type: Number, default: 0 },
      speed: { type: Number, default: 0 },
      updatedAt: { type: Date, default: Date.now },
    },
    locationHistory: [
      {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true },
        heading: { type: Number, default: 0 },
        speed: { type: Number, default: 0 },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    remarks: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'trip',
  }
);

export const Trip = mongoose.models.Trip || model('Trip', tripSchema);
export default Trip;
```

### 3.2 Bus Schema Updates (`Server/src/schema/bus.schema.js`)
Enables synchronization of live bus status with active trips:

```javascript
// Key attributes added to busSchema:
tripStatus: {
  type: String,
  enum: ['idle', 'on_trip', 'maintenance'],
  default: 'idle',
},
currentTrip: {
  type: Schema.Types.ObjectId,
  ref: 'Trip',
  default: null,
},
currentLocation: {
  latitude: { type: Number, default: 23.8103 },
  longitude: { type: Number, default: 90.4125 },
  heading: { type: Number, default: 0 },
  speed: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
}
```

### 3.3 Route Schema Updates (`Server/src/schema/route.schema.js`)
Stores geographical coordinates for origin, destination, and intermediate stops:

```javascript
// Key attributes in routeSchema:
startCoordinates: {
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
},
endCoordinates: {
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
},
stopCoordinates: [
  {
    name: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
]
```

---

## 4. Complete API Reference & JSON Payloads

### 4.1 Trip Management APIs (Base: `/api/v1/trips`)

#### `POST /api/v1/trips/start`
- **Description:** Starts a new trip for the authenticated driver or specified bus.
- **Access:** Drivers, Transportation Managers, Admins (`checkAuth('driver', 'admin')`).
- **Headers:** `Authorization: Bearer <JWT_OR_SESSION_TOKEN>`, `Content-Type: application/json`
- **Request Body:**
```json
{
  "busId": "6740a1b2c3d4e5f6a7b8c9d0",
  "routeId": "6740a2c3d4e5f6a7b8c9d1e2",
  "initialLatitude": 23.8765,
  "initialLongitude": 90.3201,
  "remarks": "Morning shift trip initiated from DIU Main Gate"
}
```
- **Response `201 Created`:**
```json
{
  "success": true,
  "message": "Trip started successfully!",
  "data": {
    "_id": "6746f3a1b2c3d4e5f6a7b8c9",
    "bus": {
      "_id": "6740a1b2c3d4e5f6a7b8c9d0",
      "busNumber": "BUS-01",
      "name": "Campus Shuttle Express",
      "licensePlate": "DHK-METRO-1122",
      "capacity": 45,
      "status": "active"
    },
    "driver": {
      "_id": "673fa1b2c3d4e5f6a7b8c999",
      "name": "Rafiq Driver",
      "email": "rafiq@campus.edu",
      "role": "driver"
    },
    "route": {
      "_id": "6740a2c3d4e5f6a7b8c9d1e2",
      "routeName": "DSC to Mirpur 10",
      "startPoint": "Daffodil International University",
      "startCoordinates": { "lat": 23.8765, "lng": 90.3201 },
      "endPoint": "Mirpur 10 Circle",
      "endCoordinates": { "lat": 23.8071, "lng": 90.3686 },
      "stops": ["Ashulia Model Town", "Mirpur Cantonment", "Milk Vita Road"],
      "stopCoordinates": [
        { "name": "Ashulia Model Town", "lat": 23.8657, "lng": 90.3300 },
        { "name": "Mirpur Cantonment", "lat": 23.8344, "lng": 90.3508 },
        { "name": "Milk Vita Road", "lat": 23.8160, "lng": 90.3628 }
      ]
    },
    "status": "in_progress",
    "startTime": "2026-11-28T08:30:00.000Z",
    "endTime": null,
    "currentLocation": {
      "latitude": 23.8765,
      "longitude": 90.3201,
      "heading": 0,
      "speed": 0,
      "updatedAt": "2026-11-28T08:30:00.000Z"
    },
    "locationHistory": [
      {
        "latitude": 23.8765,
        "longitude": 90.3201,
        "heading": 0,
        "speed": 0,
        "timestamp": "2026-11-28T08:30:00.000Z"
      }
    ],
    "remarks": "Morning shift trip initiated from DIU Main Gate"
  }
}
```

---

#### `POST /api/v1/trips/:id/location`
- **Description:** Broadcasts live GPS telemetry (coordinates, speed, heading) for an ongoing trip.
- **Access:** Drivers, Admins.
- **Headers:** `Authorization: Bearer <TOKEN>`, `Content-Type: application/json`
- **URL Parameters:** `:id` = Trip ObjectId
- **Request Body:**
```json
{
  "latitude": 23.8657,
  "longitude": 90.3300,
  "speed": 34.5,
  "heading": 142.8
}
```
- **Response `200 OK`:**
```json
{
  "success": true,
  "message": "Trip location updated successfully!",
  "data": {
    "tripId": "6746f3a1b2c3d4e5f6a7b8c9",
    "currentLocation": {
      "latitude": 23.8657,
      "longitude": 90.3300,
      "speed": 34.5,
      "heading": 142.8,
      "updatedAt": "2026-11-28T08:35:12.345Z"
    },
    "status": "in_progress"
  }
}
```

---

#### `PATCH /api/v1/trips/:id/stop`
- **Description:** Completes an active trip, timestamps end time, and resets the bus to `idle`.
- **Access:** Drivers, Transportation Managers, Admins.
- **Headers:** `Authorization: Bearer <TOKEN>`, `Content-Type: application/json`
- **Request Body:**
```json
{
  "remarks": "Trip completed smoothly. All passengers dropped off at Mirpur 10 terminal."
}
```
- **Response `200 OK`:**
```json
{
  "success": true,
  "message": "Trip completed successfully!",
  "data": {
    "_id": "6746f3a1b2c3d4e5f6a7b8c9",
    "status": "completed",
    "startTime": "2026-11-28T08:30:00.000Z",
    "endTime": "2026-11-28T09:18:22.000Z",
    "remarks": "Trip completed smoothly. All passengers dropped off at Mirpur 10 terminal."
  }
}
```

---

#### `GET /api/v1/trips/active`
- **Description:** Returns the active ongoing trip for the logged-in driver.
- **Access:** Drivers, Admins.
- **Headers:** `Authorization: Bearer <TOKEN>`
- **Response `200 OK` (Trip Active):**
```json
{
  "success": true,
  "message": "Active trip fetched successfully!",
  "data": {
    "_id": "6746f3a1b2c3d4e5f6a7b8c9",
    "bus": { "_id": "6740a1b2c3d4e5f6a7b8c9d0", "busNumber": "BUS-01", "name": "Campus Shuttle Express" },
    "route": { "_id": "6740a2c3d4e5f6a7b8c9d1e2", "routeName": "DSC to Mirpur 10" },
    "status": "in_progress",
    "startTime": "2026-11-28T08:30:00.000Z",
    "currentLocation": { "latitude": 23.8657, "longitude": 90.3300, "speed": 32, "heading": 140 }
  }
}
```
*(If no trip is active, `data` is `null`).*

---

#### `GET /api/v1/trips/live-map`
- **Description:** High-performance sanitized map feed delivering all active fleet buses, moving status, coordinates, and route waypoints for real-time passenger tracking.
- **Access:** Public / All Users.
- **Response `200 OK`:**
```json
{
  "success": true,
  "message": "Live bus map feed fetched successfully!",
  "data": {
    "liveTripsCount": 1,
    "standbyBusesCount": 5,
    "activeBusesCount": 6,
    "buses": [
      {
        "id": "6740a1b2c3d4e5f6a7b8c9d0",
        "tripId": "6746f3a1b2c3d4e5f6a7b8c9",
        "tripStatus": "on_trip",
        "isMoving": true,
        "startTime": "2026-11-28T08:30:00.000Z",
        "remarks": "On schedule",
        "distanceTraveledKm": 6.82,
        "currentLocation": {
          "latitude": 23.8344,
          "longitude": 90.3508,
          "heading": 155,
          "speed": 28,
          "updatedAt": "2026-11-28T08:44:10.000Z"
        },
        "bus": {
          "busNumber": "BUS-01",
          "name": "Campus Shuttle Express",
          "licensePlate": "DHK-METRO-1122"
        },
        "driverName": "Rafiq Driver"
      }
    ],
    "serverTime": "2026-11-28T08:44:15.000Z"
  }
}
```

---

### 4.2 Traffic & Alternative Routes APIs (Base: `/api/v1/traffic`)

#### `GET /api/v1/traffic/route/:routeId`
- **Description:** Performs full traffic analysis for a specific route: generates colored polyline segments, calculates congestion score, estimates delays, and suggests alternative bypass routes.
- **Access:** Users, Drivers, Managers, Admins.
- **Headers:** `Authorization: Bearer <TOKEN>`
- **Response `200 OK`:**
```json
{
  "success": true,
  "message": "Route traffic analysis retrieved successfully",
  "data": {
    "routeId": "6740a2c3d4e5f6a7b8c9d1e2",
    "routeName": "DSC to Mirpur 10",
    "startPoint": "Daffodil International University",
    "endPoint": "Mirpur 10 Circle",
    "distanceKm": 14.85,
    "baseDurationMin": 32,
    "estimatedDurationMin": 53,
    "estimatedDelayMin": 21,
    "traffic": {
      "level": "heavy",
      "congestionScore": 85,
      "avgSpeedKmh": 14,
      "source": "Live Bus GPS (14 km/h)",
      "note": "Severe gridlock around Mirpur Cantonment intersection",
      "updatedAt": "2026-11-28T08:42:00.000Z"
    },
    "shouldSuggestAlternative": true,
    "trafficSegments": [
      {
        "level": "moderate",
        "coords": [[23.8765, 90.3201], [23.8657, 90.3300]]
      },
      {
        "level": "heavy",
        "coords": [[23.8657, 90.3300], [23.8344, 90.3508]]
      },
      {
        "level": "heavy",
        "coords": [[23.8344, 90.3508], [23.8071, 90.3686]]
      }
    ],
    "alternativeRoutes": [
      {
        "id": "osrm-alt-1",
        "name": "Express Bypass (Daffodil International University → Mirpur 10 Circle)",
        "distanceKm": 16.2,
        "estimatedMinutes": 38,
        "timeSavedMinutes": 15,
        "trafficLevel": "clear",
        "reason": "Bypasses heavy congestion; saves ~15 mins",
        "geometry": [
          [23.8765, 90.3201],
          [23.8820, 90.3450],
          [23.8400, 90.3700],
          [23.8071, 90.3686]
        ]
      },
      {
        "id": "campus-bypass-1",
        "name": "Outer Ring Bypass (Daffodil International University → Mirpur 10 Circle)",
        "distanceKm": 17.5,
        "estimatedMinutes": 41,
        "timeSavedMinutes": 12,
        "trafficLevel": "clear",
        "reason": "Avoids main corridor congestion; saves ~12 mins",
        "geometry": [
          [23.8765, 90.3201],
          [23.8498, 90.3363],
          [23.8071, 90.3686]
        ]
      }
    ]
  }
}
```

---

#### `POST /api/v1/traffic/route/:routeId/report`
- **Description:** Allows drivers or transportation managers to report real-time road conditions (`clear`, `moderate`, `heavy`), which temporarily overrides automated heuristics and updates alternatives.
- **Access:** Drivers, Transportation Managers, Admins.
- **Headers:** `Authorization: Bearer <TOKEN>`, `Content-Type: application/json`
- **Request Body:**
```json
{
  "level": "heavy",
  "note": "Road construction work near Sony Cinema Hall, traffic crawled to 10 km/h"
}
```
- **Response `200 OK`:** Returns full updated traffic analysis reflecting the submitted report.

---

#### `GET /api/v1/traffic/overview`
- **Description:** Returns high-level traffic summary across all active campus routes for executive fleet dashboards.
- **Access:** Authenticated users.
- **Response `200 OK`:**
```json
{
  "success": true,
  "message": "Traffic overview fetched successfully",
  "data": [
    {
      "routeId": "6740a2c3d4e5f6a7b8c9d1e2",
      "routeName": "DSC to Mirpur 10",
      "startPoint": "Daffodil International University",
      "endPoint": "Mirpur 10 Circle",
      "traffic": {
        "level": "heavy",
        "congestionScore": 85,
        "avgSpeedKmh": 14,
        "source": "Reported by Rafiq Driver"
      },
      "needsAlternative": true
    }
  ]
}
```

---

## 5. Backend Architecture & Line-by-Line Code Analysis

### 5.1 Trip Module

#### `Server/src/app/module/Trip/trip.validation.js`
Validates incoming payload integrity before entering business logic:
- **`startTripValidationSchema`**: Ensures `busId` and `routeId` are valid strings if passed; permits optional `initialLatitude`, `initialLongitude`, and `remarks`.
- **`updateLocationValidationSchema`**: Enforces required numeric `latitude` (between -90 and 90) and `longitude` (between -180 and 180), with optional `speed` and `heading`.
- **`stopTripValidationSchema`**: Allows optional remarks upon completion.

#### `Server/src/app/module/Trip/trip.service.js`
Contains mathematical, temporal, and database synchronization routines:

```javascript
// Lines 7-28: Haversine distance calculation
const calculateDistanceKm = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

// Lines 30-37: Trigonometric bearing computation for bus orientation
const calculateBearing = (lat1, lng1, lat2, lng2) => {
  const dLng = toRad(lng2 - lng1);
  const y = Math.sin(dLng) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
  return Math.round(((toDeg(Math.atan2(y, x)) + 360) % 360) * 10) / 10;
};
```

- **`startTrip` (Lines 53–145):**
  1. Locates driver's assigned bus or verifies specified `busId`.
  2. Ensures an active route is associated.
  3. Checks for any conflict with existing `in_progress` trips for this driver or bus, preventing duplicate active sessions.
  4. Resolves starting coordinates from route metadata or device GPS.
  5. Creates `Trip` document and updates `Bus.tripStatus = 'on_trip'`.
- **`stopTrip` (Lines 147–177):**
  1. Finds the active trip matching `driverId` and `tripId`.
  2. Sets `trip.status = 'completed'` and `trip.endTime = new Date()`.
  3. Resets `Bus.tripStatus = 'idle'` and clears `Bus.currentTrip = null`.
- **`updateTripLocation` (Lines 179–252):**
  1. Validates trip existence and verifies ownership.
  2. Computes dynamic bearing from previous coordinates if `heading` is missing or 0.
  3. Computes estimated speed from distance and time delta if hardware GPS speed is unavailable.
  4. Appends to `locationHistory` (capped at 300 points to prevent document bloat).
  5. Concurrently synchronizes `Bus.currentLocation`.
- **`getLiveBusMapFeed` (Lines 281–404):**
  1. Concurrently fetches active trips, fleet buses, and routes.
  2. Distinguishes moving buses from stationary buses using speed thresholds and timestamps.
  3. Normalizes coordinate models for seamless frontend mapping consumption.

---

### 5.2 Traffic & Alternative Routes Module

#### `Server/src/app/module/Traffic/traffic.service.js`
Implements the multi-tiered traffic calculation engine:

```javascript
// Lines 24-48: OSRM Remote Road Routing Query
const fetchOSRMRoutes = async (waypoints) => {
  if (!waypoints || waypoints.length < 2) return [];
  const coordStr = waypoints.map((w) => `${w.lng},${w.lat}`).join(';');
  const url = `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson&alternatives=true`;
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500); // 4.5s resilience timeout
  const res = await fetch(url, { signal: controller.signal });
  clearTimeout(timeoutId);
  
  const data = await res.json();
  return data.routes.map((r) => ({
    distanceKm: Number((r.distance / 1000).toFixed(2)),
    durationMin: Math.max(1, Math.round(r.duration / 60)),
    geometry: (r.geometry?.coordinates || []).map(([lng, lat]) => [lat, lng]),
  }));
};
```

- **`computeTrafficCondition` (Lines 53–119):**
  - **Hour Evaluation:** Assesses whether current time falls within morning peak (08:00–10:00) or evening peak (17:00–20:00).
  - **Telemetry Correlation:** Examines live bus speeds operating on that route. A speed $< 15\text{ km/h}$ raises condition to `heavy`.
  - **Incident Override:** Checks in-memory cache `reportedTrafficStore`. Reports submitted within the last 30 minutes take precedence over automated heuristics.
- **`trafficSegments` Generation (Lines 192–211):**
  - Splits the continuous route polyline into 3 spatial sections (entry, mid-transit, exit corridor).
  - Assigns color classifications: `heavy` congestion paints mid and exit segments red; `moderate` highlights bottlenecks in amber.
- **`alternativeRoutes` Engine (Lines 218–295):**
  1. Takes secondary route alternatives provided by OSRM.
  2. Injects direct bypass geometry around intermediate stops if standard roads are congested.
  3. Identifies alternative active campus routes traversing similar corridors with lower congestion scores.
  4. Calculates predicted time savings (`timeSavedMinutes = estimatedDurationMin - altMinutes`).

---

## 6. Frontend Architecture & Component Breakdown

### 6.1 Driver Live Trip Management (`DriverLiveTripTab.jsx`)
File: `Clint/src/Pages/Driver/components/DriverLiveTripTab.jsx`

#### Key Operational States
- `activeTrip`: Stores active trip object returned from `/api/v1/trips/active`.
- `autoShare`: Boolean toggling continuous GPS broadcasting via `navigator.geolocation.watchPosition`.
- `currentCoords`: Current latitude, longitude, speed, and heading.
- `trafficData`: Real-time traffic analysis and suggested alternatives for the active route.
- `selectedAlternative`: Currently previewed bypass route.

#### Core Workflows
1. **Starting the Trip:**
   - Invokes `apiClient.post('/api/v1/trips/start', { busId, routeId, ... })`.
   - On success, triggers timer, updates UI to active operational state, and refreshes parent state.
2. **Auto-Share GPS Tracking:**
   ```javascript
   watchIdRef.current = navigator.geolocation.watchPosition(
     (pos) => {
       const { latitude, longitude, speed, heading } = pos.coords;
       broadcastLocation(
         latitude,
         longitude,
         speed ? Math.round(speed * 3.6) : 0, // m/s to km/h
         heading || 0
       );
     },
     (err) => {
       toast.error('Device GPS unavailable. You can use manual simulation.');
       setAutoShare(false);
     },
     { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
   );
   ```
3. **Broadcasting & Telemetry Sync:**
   - Calls `POST /api/v1/trips/${activeTrip._id}/location`.
   - Updates `locationHistory` trail for map rendering.
4. **Traffic Reporting Action:**
   - Driver clicks 🟢 Clear, 🟡 Moderate, or 🔴 Heavy Congestion buttons.
   - Posts to `/api/v1/traffic/route/${routeId}/report` and updates local map instantly.
5. **Stopping the Trip:**
   - Opens confirmation modal, captures optional driver notes, sends `PATCH /api/v1/trips/${activeTrip._id}/stop`, clears timers, and resets state.

---

### 6.2 Traffic & Alternatives Panel (`TrafficAndAlternativesPanel.jsx`)
File: `Clint/src/Components/Map/TrafficAndAlternativesPanel.jsx`

Provides a self-contained card showing:
1. **Congestion Status Header:** Level badge (`Clear`, `Moderate`, `Heavy`), congestion score percentage, average corridor speed, and source indicator.
2. **Trip ETA & Delay Card:** Base estimated minutes, current duration with traffic delay, and delay delta in red text.
3. **Driver Report Action Bar:** Interactive reporting buttons enabling one-touch incident reporting.
4. **Alternative Route List:**
   - Cards displaying bypass names, distance in km, ETA, and time saved badge (e.g., *“Save 15 mins”*).
   - "Preview on Map" button communicating with map polyline state via `onSelectAlternative`.

---

### 6.3 Dual-Engine Map Visualization (`GoogleMapView.jsx`)
File: `Clint/src/Components/Map/GoogleMapView.jsx`

Supports both **Leaflet (OpenStreetMap)** and **Google Maps JavaScript API** with an interactive engine switcher:
- **Vehicle Markers:** Custom rotating SVG bus icon reflecting vehicle heading bearing ($0^\circ\text{--}360^\circ$).
- **Pulsing Animation:** Animated CSS pulse halo indicating live data transmission.
- **Traffic Polyline Layer:**
  - Standard polyline is substituted with segmented polylines (`trafficSegments`) colored green (`#10b981`), amber (`#f59e0b`), and red (`#ef4444`).
- **Alternative Route Layer:**
  - Cyan dashed line (`#06b6d4`, `dashArray: '8, 8'`) demonstrating the bypass path when an alternative is selected.
- **Stop Markers & Popups:** Displays sequence badges (`#1`, `#2`) with stop names and coordinates.

---

### 6.4 Real-Time Passenger & Fleet Tracking (`LiveFleetTracker.jsx` & `ActiveBusesMap.jsx`)
- Polls `/api/v1/trips/live-map` every 5 seconds.
- Displays live cards for each moving bus showing driver name, current stop, speed, and time since last GPS sync.
- Integrates `TrafficAndAlternativesPanel` to inform passengers of upcoming traffic delays along their bus route.

---

## 7. Algorithmic Heuristics & External Integrations

### OSRM Road Distance & Geometry
```
Endpoint: https://router.project-osrm.org/route/v1/driving/{lng1},{lat1};{lng2},{lat2}?overview=full&geometries=geojson&alternatives=true
```
- Converts high-level campus waypoint coordinates into road-following line strings.
- Provides fallback to Haversine straight-line distance if the public routing server is slow or offline.

### Traffic Congestion Scoring Formula
The system computes an integer score $C \in [0, 100]$:
$$C = w_{\text{speed}} \cdot S_{\text{speed}} + w_{\text{time}} \cdot S_{\text{time}} + w_{\text{report}} \cdot S_{\text{report}}$$

Where:
- $S_{\text{speed}}$: Calculated from telemetry: $\text{speed} < 15 \implies 85$, $\text{speed} < 28 \implies 55$, $\text{speed} \ge 28 \implies 18$.
- $S_{\text{time}}$: Peak hour multiplier: morning/evening peaks yield score $78$; afternoon yields $52$; off-peak yields $20$.
- $S_{\text{report}}$: Manual incident report ($88$ for heavy, $56$ for moderate, $15$ for clear) with a 30-minute decay timeout.

### Alternative Route Benefit Calculation
$$\Delta T = T_{\text{congested}} - T_{\text{bypass}}$$
If $\Delta T \ge 2\text{ minutes}$, the alternative corridor is flagged with `shouldSuggestAlternative = true` and ranked by maximum time saved.

---

## 8. Error Handling, Fallbacks & Edge Cases

| Error / Failure Scenario | Handling Mechanism | User / System Impact |
| :--- | :--- | :--- |
| **User Denies Browser GPS Permission** | Triggers automated IP Geolocation fallback (`https://ipwho.is/`). | Bus location is initialized to campus/city area; driver can also use manual waypoint simulation. |
| **Google Maps Billing / API Error** | Dual-engine fallback in `GoogleMapView.jsx` switches automatically to Leaflet OSM. | Zero UI breakage; map renders using free OpenStreetMap tiles with complete feature parity. |
| **OSRM API Outage / Network Timeout** | `AbortController` aborts after $4500\text{ms}$; defaults to Haversine calculation and geometric bypass paths. | Traffic panel continues functioning with calculated fallback ETAs. |
| **Driver Drops Network Mid-Trip** | Telemetry queue stores latest points; bus remains in `on_trip` state with "Last seen X mins ago" badge. | Passengers know the bus is in transit even if offline for a short interval. |
| **Duplicate Trip Initiation** | Service verifies `$or: [{ driver: driverId }, { bus: bus._id }]` with `status: 'in_progress'`. | Returns HTTP 400 with a clear message: *"An active trip is already in progress for this bus"*. |
| **Postman / Client Auth Token Missing** | Express middleware `checkAuth` validates session or `Authorization: Bearer <token>`. | Returns HTTP 401 with standard JSON error message. |

---

## 9. Step-by-Step Testing & Verification Guide

### Step 1: Start a Trip (as Driver)
1. Log in to the application as a user with the `driver` role.
2. Navigate to `/driver` and open the **Live Trip & GPS** tab.
3. Verify your assigned bus (e.g. `BUS-01`) and route are selected.
4. Click **Start Trip**.
5. **Expected Result:**
   - Active trip card appears with timer ticking.
   - Status badge shows `In Progress`.
   - Initial coordinates plot on the interactive map.

### Step 2: Test Live GPS & Location Simulation
1. Toggle **Auto-Share Device GPS** on, or click **Broadcast Current GPS**.
2. Click **Advance to Next Stop** or pick any waypoint from the Simulation Controls.
3. **Expected Result:**
   - The bus pin smoothly repositions to the new coordinates.
   - The vehicle heading marker rotates to match the direction of travel.
   - Estimated speed updates in the telemetry widget.

### Step 3: Verify Traffic Analysis & Alternative Routes
1. Look at the **Traffic & Alternative Routes** panel on the right side of the Driver Portal.
2. Observe the current congestion rating and estimated travel time.
3. Click **Report Heavy Traffic (🔴 Heavy)**.
4. **Expected Result:**
   - Success toast appears: *"Traffic condition reported: HEAVY"*.
   - Congestion score jumps to $\ge 85\%$.
   - The route polyline splits into red-colored traffic segments.
   - An alternative bypass route appears (e.g., *"Express Bypass"* or *"Outer Ring Bypass"*) indicating time saved (e.g., *"Saves ~15 mins"*).
   - Click **Preview on Map** to inspect the dashed cyan alternative path.

### Step 4: Verify Passenger Live Fleet Map
1. Open an incognito browser window or navigate to `/` as a passenger.
2. Open the **Live Bus Map** (`LiveFleetTracker` or `ActiveBusesMap`).
3. **Expected Result:**
   - The active bus appears in motion with a pulsing indicator.
   - Clicking the bus displays its live speed, route, and current delay.

### Step 5: Stop the Trip
1. In the Driver Portal, click **Stop / Complete Trip**.
2. Enter trip completion remarks and confirm.
3. **Expected Result:**
   - Trip concludes cleanly; active trip view clears.
   - Bus status returns to `idle`.
   - The trip is permanently archived in the **Trip History** tab with full duration and coordinates.

---
*End of Technical Specification Document.*

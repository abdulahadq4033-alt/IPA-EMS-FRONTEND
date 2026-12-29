# IPA-EMS 3D Studio

Intelligent Priority-Aware Energy Management System — interactive 3D digital twin.

## Setup

```bash
npm install
npm run dev
```

Then open the URL shown (usually http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Implemented

### Scene and visualisation modes
- Dark digital-twin interface (light theme still available in the top bar).
- Six visualisation modes in the view bar: City, Energy Flow, Wiring, Priority, Hardware, Exploded HW.
- Switching modes keeps the scene, objects, edits and simulation state.
- Priority mode adds priority rings and priority badges to the eight consumer buildings.
- Exploded HW mode separates the hardware components without changing saved positions.
- Smooth camera presets: Perspective, Isometric, Top, Front, Side, Electronics, plus Reset View.

### Smart city, generation and hardware
- Common platform with Generation Zone, four city clusters, Electronics Zone, roads, crossings, trees and street lights.
- Eight consumer buildings with architectural details and signboards: Hospital, Residential Area, School, Shopping Complex, Government Office, Industrial Factory, Water Pumping Station, EV Charging Station.
- Generation installations: Solar Power Plant, Wind Power Plant (blades rotate in proportion to simulated wind output), Thermal Power Plant, Battery Storage.
- Electronics Zone: ESP32, 2 x ULN2803A drivers, INA219 sensor, LED connection terminals (12 blocks) and 5V power supply.
- All objects can be selected, renamed, recoloured, hidden, moved, rotated, scaled, duplicated and deleted (the base cannot be duplicated or deleted).

### Electrical distribution network (conceptual)
- Generation Sources -> EMS Controller (ESP32) -> Distribution Network -> Eight Consumer Buildings.
- 3D cable models, animated energy-flow dots, junction nodes, terminals and connection labels.
- Colour conventions: yellow solar, blue wind, orange thermal, green battery, cyan distribution, amber waiting/deferred, red fault/disconnected.
- Selecting a consumer highlights its supply path. Selecting a generation source highlights its feeder and route to the controller.
- Branch flow speed and activity follow the simulated allocation.
- INA219 is shown only on the installed 5V LED branch, not on the eight buildings.

### LED system
- 44 LEDs in 12 groups: 4 generation groups x 3 LEDs, 8 consumer groups x 4 LEDs.
- Per-group ON/OFF, colour and brightness. All ON / All OFF.
- States follow the simulation: powered, restored (pulse), waiting, fault, or disabled.
- LED control is a software simulation only.

### IPA-EMS simulation (simulated values, not hardware readings)
- Generation scheduling: solar, wind, battery charge/discharge and thermal for residual demand.
- Distribution scheduling: priority-aware allocation using the scores 100, 90, 80, 70, 60, 40, 30, 20.
- Flexible loads (Industrial Factory, Shopping Complex, EV Charging Station) are deferred when power is short.
- Fairness rotation shares spare power among deferred flexible loads each cycle.
- Controlled restoration marks recently restored loads.
- Dashboard shows generation, demand, available power, allocation, battery state, active consumers, distribution status and alerts.
- Controls for solar/wind capacity and factor, thermal maximum, demand factor, battery charge/capacity and fairness.

### Editing and engineering tools
- Left panel tabs: Scene hierarchy and EMS Dashboard.
- Properties panel: energy status for the selected building/source, hardware roles, position (mm), rotation, dimensions, scale, duplicate, delete, reset transform.
- Measure tool, grid toggle, snap toggle (gizmo position/rotation/scale snapping).
- Save / Load in the browser (localStorage), Export / Import JSON, PNG screenshot, Reset project.
- View mode / Edit mode read-only protection.

## Notes and limits

- Dimensions, positions and the 100 mm/unit scale are provisional placeholders.
- All energy values are simulated. No live hardware data is read from the ESP32 or INA219.
- The wiring and electrical distribution are conceptual representations only. GPIO assignments, channel mapping, wire gauges and real electrical connections are not defined and must be verified before construction.
- Building signboards use simple text plates, not exact brand or official signs.

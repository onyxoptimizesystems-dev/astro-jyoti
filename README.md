# VastuJyoti — mobile app (React Native)

Five modules (Vastu, Janam Kundali, Prashna, Hast Rekha, Samudrik) plus auth, home, reports, profile and Plus pricing. React Native 0.88 (bare CLI), TypeScript.

## Run

Requires **Node ≥ 22** (`nvm use 22`). The Mac's main disk is nearly full, so build into the SSD: `xcodebuild … -derivedDataPath ios/build/DerivedData`.

```bash
npm install
cd ios && pod install && cd ..
npm start            # Metro
npm run ios          # or: npm run android
```

Demo login (mock mode): any 10-digit mobile number, any 6-digit OTP. `000000` shows the error state.

## Structure

```
src/
├── screens/<module>/      one folder per module (auth, home, reports, profile, pricing, vastu,
│                          prashna, samudrik, hastRekha, astrology) + index.ts
├── components/
│   ├── common/            design-system building blocks (Button, Card, Input, Screen, HeroHeader,
│   │                      Skeleton*, QueryView, ProgressRing, SegmentedControl, …)
│   ├── navigation/        AnimatedTabBar
│   └── <module>/          module widgets (ZoneMap, KundaliChart, GuidedScan, VerdictCard, …)
├── images/                SVG artwork (Logo, Mandala, onboarding)
├── utils/                 theme (colours, spacing, type, motion), config, format, storage, modules
├── services/
│   ├── api/baseApi.ts     one RTK Query slice
│   ├── api/modules/<module>/<endpoint>.ts   one file per endpoint + types.ts + index.ts
│   └── mocks/             in-memory mock server (same envelope as astro-backend)
├── redux/                 store, hooks, slices (auth, app), listeners (session persistence)
├── navigation/            routes, types, Root/Auth/Main/Tab navigators, stacks/<module>Routes.tsx
└── hooks/                 useOpenReport, useJobPolling, useDebouncedValue, useMinimumDelay
```

## Camera

Palm scan uses `react-native-vision-camera` 5 (with `react-native-nitro-modules` and `react-native-nitro-image`) through `hooks/useScanCamera.ts` and `components/scan/GuidedScan.tsx`: live preview behind the hand outline, retake / use-photo review, permission prompts. Photos are temporary files and are not uploaded. The iOS Simulator has no camera, so there the capture is simulated — test the real camera on a device.

## Vastu floors and plot size

One floor plan per floor, ground to third (`utils/vastu.ts` → `FLOORS`, `MAX_FLOOR_NUMBER`). *Draw by hand* (and *Edit the plan* on any plan) opens the plan editor (`screens/vastu/PlanEditorScreen.tsx`, `components/vastu/PlanCanvas.tsx`, `utils/planEditor.ts`): plot width × depth, rooms dragged and resized on a 1 ft / 0.5 m grid, the main door tapped onto a wall, and north set with 8 presets plus 5° turns — every wall is labelled with the direction it faces. Saving calls `PUT /vastu/plans/:id/model`; rooms are rectangles for now and fixtures (tanks, borewell) are not editable yet. **Room interiors**: every room has *Plan interior* (`components/vastu/RoomInteriorEditor.tsx`, `utils/interior.ts`) — place furniture/fittings (bed, stove, sink, toilet seat, mandir, locker…) on the room's own 3 × 3 grid, set which way each faces, and get live Vastu checks. Items are saved on the room as `interior.items` and analysed by astro-backend's `interior` rules (`seeds/vastu-interior-rules.seed.ts`); `INTERIOR_RULES` in `utils/interior.ts` mirrors them for the live hints, so keep both in step. A property can store its plot side lengths (`plotDimensions`: unit + north / east / south / west), entered on *New property* or later from the property screen. astro-backend enforces the same rules (migration `AddProjectPlotDimensions`).

## Rules of the codebase

- **Data**: every request is an RTK Query endpoint (`baseApi.injectEndpoints`) in its own file. Screens use the generated hooks; `QueryView` handles loading (skeleton) / error (retry) / empty.
- **UI**: screens only compose components from `src/components` — no ad-hoc styling of buttons, cards, inputs or text.
- **Routes**: always `ROUTES.X` from `navigation/routes.ts`, typed by `navigation/types.ts`.
- **Mocks → real API**: `utils/config.ts` → `useMocks`. Vastu endpoints already match astro-backend; switch module by module as backend APIs go live.

## Not done yet

On-device palm/face landmarks (MediaPipe) on the captured photos, face scan camera (palm scan already uses the camera), using the plot size to draw the plot boundary, document/file picker for plan upload, non-rectangular rooms/plots and fixtures in the plan editor, payments (Razorpay / IAP), date picker, Hindi translations, unit tests (the template test needs native-module mocks).

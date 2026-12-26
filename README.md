# Attune

Attune is a desktop companion for becoming more aware of your body’s responses during conversations and reflecting on how you communicate. It is powered by the **Presage SmartSpectra SDK**, which measures pulse rate and breathing rate from a camera.

Attune is designed for self-awareness, not emotion detection. A change in pulse or breathing does not tell Attune whether someone is anxious, confident, honest, or comfortable. The app shows the measurements and lets the person decide what they mean to them.

## What you can do

- Set a communication intention before a conversation, such as speaking clearly, listening attentively, or expressing a boundary.
- Start a simulated call companion with participant names, call controls, and a live view of available physiological measurements. The call is a prototype simulation and does not connect to Zoom, Meet, Teams, or another conferencing service.
- Calibrate a personal baseline. Attune collects stable pulse and breathing readings independently for up to 90 seconds. It can save a partial baseline when only one signal is available.
- Receive a check-in during an active session when a reliable pulse or breathing reading crosses its baseline threshold across readings spanning at least five seconds. The prompt disappears after ten seconds. It can appear again if the signal returns within baseline and later changes again.
- Choose to continue, take a moment, reflect, express a boundary, or leave the conversation.
- Review the session and write your own reflection afterward. Attune does not assign communication scores or generate psychological conclusions.

Pulse and breathing rates are estimates delivered at intervals. They are not continuous physiological waveforms. Attune displays unavailable readings instead of filling gaps with generated data.
<img width="1920" height="1080" alt="Screenshot (538)" src="https://github.com/user-attachments/assets/55310824-6e30-46b7-b431-ed657f28acec" />
<img width="1920" height="1080" alt="Screenshot (537)" src="https://github.com/user-attachments/assets/49462dd7-bfbe-4f5c-a75b-c1070af7a1d3" />


## How SmartSpectra is integrated

The Electron main process creates a Presage SmartSpectra SDK session and requests pulse rate and breathing rate. It selects the default camera at 640×480 and 30 FPS, subscribes to SDK measurement, validation, processing, and error events, and decodes the actual SDK measurement payloads. The app keeps the latest timestamped pulse and breathing readings separately because each signal can update at a different interval.

The React interface receives derived measurements through the Electron preload bridge. It shows readings, confidence, signal quality, baseline comparisons, and a step-style trend graph. Baseline and change detection require stable SDK measurements. SDK telemetry is disabled.

## Tech stack

- Electron for the desktop app and local SDK integration
- React and TypeScript for the interface
- Vite for development and builds
- Presage SmartSpectra Node.js SDK for camera-based pulse and breathing measurements
- Recharts for the live measurement trend
- Local JSON persistence in Electron’s user-data folder

## Setup

### Requirements

Node.js 20 or newer, npm, a camera, and a Presage API key. SmartSpectra authentication requires network access.

### Install and build

```sh
npm install
npm run build
```

### Configure the Presage key

Add your key once to `PRESAGE_API_KEY` in `electron/local-config.cjs`. That local file is ignored by Git and should not be committed or shared. Register for a key through [Presage](https://physiology.presagetech.com/).

### Launch

```sh
npm run desktop
```

Allow camera access in Windows if prompted, then read and accept the in-app camera consent before starting sensing. For calibration, sit still in good, even lighting with your face and upper chest visible. Avoid talking while the breathing measurement establishes. Calibration ends after the available baseline signals meet their stable measurement windows or after 90 seconds.

## Privacy and data

The camera is used for SmartSpectra sensing. Attune does not display or save raw camera footage. It stores derived baseline values, session measurements, and reflections locally in `attune.json` inside Electron’s user-data folder.

The SmartSpectra SDK is configured with telemetry disabled. Settings provides controls to clear the baseline and delete local session history.

Attune is a general wellness and reflection tool. It does not provide medical diagnosis, treatment, or medical decision-making.

## Links

- [Dev.to project write-up](./devto.md)
- [Presage SmartSpectra Node.js documentation](https://presagetech.com/docs/smartspectra-sdk/nodejs)
- [SmartSpectra metrics guide](https://presagetech.com/docs/smartspectra-sdk/nodejs/metrics)

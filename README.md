# Attune

### A real-time self-awareness companion for meaningful conversations.

Attune is a desktop application designed to help people become more aware of their physiological responses during important conversations, such as job interviews, presentations, client meetings, and difficult discussions.

During these conversations, people often concentrate on listening, choosing their words, and responding appropriately. In doing so, they may overlook changes in their own physical responses, such as an increase in pulse rate or a change in breathing.

Attune addresses this gap by making these physiological changes visible during a conversation. Powered by the **Presage SmartSpectra SDK**, it measures pulse and breathing rate through a camera, establishes personal baselines, and provides gentle check-ins when sustained changes occur.

Rather than interpreting these changes as emotions or judging communication performance, Attune gives users information about their own physiological responses so they can decide what those changes mean to them.

The goal is to help people stay aware of themselves while remaining focused on the conversation.

---

## Table of Contents

- [Key Features](#key-features)
- [How Attune Works](#how-attune-works)
- [Human Signal Processing](#human-signal-processing)
- [Application Architecture](#application-architecture)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Privacy and Data Handling](#privacy-and-data-handling)
- [Limitations and Scope](#limitations-and-scope)
- [Documentation](#documentation)

---

## Key Features

- **Communication Intentions:** Set a personal intention before a conversation, such as speaking clearly, listening attentively, or expressing a boundary.
- **Live Physiological Monitoring:** View pulse and breathing measurements obtained through Presage SmartSpectra.
- **Personal Baselines:** Establish individual reference values for pulse and breathing instead of relying on universal thresholds.
- **Contextual Check-ins:** Receive a neutral prompt when a reliable physiological measurement shows a sustained change from the personal baseline.
- **User-Controlled Responses:** Choose to continue, take a moment, reflect, express a boundary, or leave the conversation.
- **Post-Session Reflection:** Review session information and record personal reflections.
- **Local Data Storage:** Keep session information, baselines, and reflections on the user's device.

### Conversation Companion Interface

Attune includes a simulated video-call interface with participant names, avatars, call controls, and a dedicated physiological signal panel.

The interface demonstrates how Attune could accompany a video meeting without displaying the user's camera feed.

<img width="1913" height="988" alt="Screenshot (539)" src="https://github.com/user-attachments/assets/350334c3-d96f-47f4-89f2-da4597e63880" />

---

## How Attune Works

Attune follows a six-step workflow:

1. **Set an intention:** Choose what you want to focus on during the upcoming conversation.
2. **Start a session:** Open the Attune conversation companion and provide camera consent.
3. **Calibrate:** Collect stable physiological readings to establish personal baselines.
4. **Monitor:** View available pulse and breathing measurements during the session.
5. **Check in:** Receive a neutral prompt when a reliable signal shows a sustained change from its baseline.
6. **Reflect:** Review the session and record your own observations afterward.

Attune does not decide what a physiological change means. The user remains responsible for interpreting their own experience and choosing how to respond.

---

## Human Signal Processing

Attune currently uses two physiological signals provided by the Presage SmartSpectra SDK.

| Signal | Purpose |
|---|---|
| Pulse rate | Helps users notice changes in their heart rate. |
| Breathing rate | Helps users notice changes in their breathing pattern. |

### 1. SmartSpectra SDK Integration

The Electron main process initializes a Presage SmartSpectra SDK session and requests pulse rate and breathing rate.

The application:

- Selects the default camera at 640 × 480 resolution and 30 FPS.
- Subscribes to SDK measurement, validation, processing, and error events.
- Decodes actual SDK measurement payloads.
- Maintains separate timestamped readings for pulse and breathing because the signals update at different intervals.
- Passes derived measurements to the React interface through the Electron preload bridge.

### 2. Personal Baseline Calibration

Attune establishes a separate baseline for each physiological signal using stable SDK measurements collected during a calibration window of up to 90 seconds.

The calibration process supports partial baselines when only one signal is available.

This approach allows the application to compare incoming measurements against an individual's own reference values rather than applying the same threshold to every user.

### 3. Sustained Change Detection

During an active session, incoming measurements are compared against their respective baselines.

A check-in is triggered when a reliable pulse or breathing measurement crosses its baseline threshold across readings spanning at least five seconds.

To avoid repeated prompts:

- The check-in disappears after ten seconds.
- A new check-in can occur after the signal returns within its baseline range and subsequently changes again.
- Signal confidence and stability are considered when evaluating measurements.

<img width="1890" height="970" alt="Screenshot (544)" src="https://github.com/user-attachments/assets/2ed6c4f2-200e-4c8a-aa52-979754d39970" />

<img width="1883" height="937" alt="Screenshot (545)" src="https://github.com/user-attachments/assets/b11e762d-8f74-4e20-8897-0b7e4bbb644c" />

---

## Application Architecture

Attune uses Electron for desktop functionality and local SDK integration, while React handles the user interface.

```text
                    Camera
                       |
                       v
             Presage SmartSpectra SDK
                       |
                       v
              Electron Main Process
                       |
                SDK Event Handling
                       |
                       v
              Signal Processing Layer
                       |
               +-------+-------+
               |               |
               v               v
          Pulse Readings   Breathing Readings
               |               |
               v               v
          Personal          Personal
          Baseline          Baseline
               |               |
               +-------+-------+
                       |
                       v
                Change Detection
                       |
                       v
                Electron Preload
                       |
                       v
                 React Interface
                       |
               +-------+-------+
               |               |
               v               v
          Live Signals      Check-ins
               |               |
               +-------+-------+
                       |
                       v
               Session Reflection
                       |
                       v
                Local Persistence
```

Session information, baseline values, and reflections are persisted locally in the Electron application's user-data directory.

---

## Technology Stack

| Technology | Usage |
|---|---|
| Electron | Desktop application and local SDK integration |
| React | User interface |
| TypeScript | Application logic and type safety |
| Vite | Development server and build tooling |
| Presage SmartSpectra Node.js SDK | Camera-based physiological measurements |
| Recharts | Measurement trend visualization |
| JSON | Local session and baseline persistence |

---

## Getting Started

### Prerequisites

Before running Attune, ensure you have:

- Node.js 20 or newer
- npm
- A working camera
- A Presage SmartSpectra API key
- An active internet connection for SmartSpectra authentication

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd attune
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure the Presage API Key

Add your API key to `PRESAGE_API_KEY` in:

```text
electron/local-config.cjs
```

The local configuration file is ignored by Git. Do not commit or share your API key.

You can register for a key through the [Presage website](https://physiology.presagetech.com/).

### 4. Build the Application

```bash
npm run build
```

### 5. Launch Attune

```bash
npm run desktop
```

### 6. Camera Calibration

Allow camera access when prompted and accept the in-app camera consent before starting physiological sensing.

For more reliable measurements:

- Sit relatively still during calibration.
- Use good, even lighting.
- Keep your face and upper chest visible.
- Avoid talking while the breathing measurement establishes.

Calibration ends when the available baseline signals meet their stable measurement requirements or the 90-second window expires.

---

## Privacy and Data Handling

Privacy is an important part of Attune's design.

- **Camera Access:** Explicit user consent is required before physiological sensing begins.
- **No Video Recording:** Camera footage is used for SmartSpectra sensing and is neither displayed nor saved by Attune.
- **Local Storage:** Derived baseline values, session measurements, and reflections are stored locally in `attune.json` within Electron's user-data directory.
- **Data Deletion:** Users can clear their saved baseline and delete local session history through Settings.
- **SDK Telemetry:** SmartSpectra SDK telemetry is disabled.
- **API Key Security:** The local configuration containing the Presage API key is excluded from version control.
- **No External AI Services:** Attune does not send personal session information to external AI services.

SmartSpectra authentication and physiological measurement use Presage's services.

---

## Documentation

- [Presage SmartSpectra Node.js Documentation](https://presagetech.com/docs/smartspectra-sdk/nodejs)
- [SmartSpectra Metrics Guide](https://presagetech.com/docs/smartspectra-sdk/nodejs/metrics)
- [Attune Project DEV article](https://dev.to/abankita/attune-show-up-the-way-you-intend-in-every-conversation-11cl)

---

# Golf Swing Analysis MVP
## Product Requirements Document

---

## 1. Introduction/Overview

The Golf Swing Analysis MVP is a cross-platform mobile application that allows golfers to record their swings and receive AI-powered feedback. The app uses automatic swing detection to capture swings hands-free, submits the video to Claude's Vision API via a Model Context Protocol (MCP) server, and displays text-based improvement suggestions to the user.

**Problem Statement:** Amateur golfers lack access to affordable, immediate feedback on their swing mechanics. Professional coaching is expensive and not always available, leaving golfers to practice without knowing if they're reinforcing bad habits.

**Solution:** An AI-powered mobile app that automatically detects and analyzes golf swings, providing actionable text feedback within seconds.

---

## 2. Goals

1. Enable users to record golf swings with automatic swing detection (no manual start/stop required)
2. Successfully submit swing videos to Claude Vision API via an MCP server
3. Display clear, actionable text-based feedback to help users improve their swing
4. Create a seamless, minimal-friction user experience for rapid swing iteration

---

## 3. User Stories

### US-1: Record a Swing
**As a** golfer
**I want to** have my swing automatically detected and recorded
**So that** I can focus on my swing without manually operating the app

**Acceptance Criteria:**
- App continuously monitors camera feed when in recording mode
- Swing start and end are automatically detected
- User receives visual confirmation when a swing is captured

### US-2: Receive Swing Feedback
**As a** golfer
**I want to** receive text-based feedback about my swing
**So that** I can understand what to improve

**Acceptance Criteria:**
- Feedback is displayed within 10 seconds of swing completion
- Feedback contains specific, actionable improvement suggestions
- Feedback is written in plain language (no technical jargon)

### US-3: Continuous Practice Session
**As a** golfer
**I want to** take multiple swings in succession
**So that** I can practice and receive feedback without restarting the app

**Acceptance Criteria:**
- After viewing feedback, user can immediately take another swing
- No manual reset or navigation required between swings
- App remains in "ready" state for next swing detection

---

## 4. Functional Requirements

### 4.1 Video Capture & Swing Detection

| ID | Requirement |
|----|-------------|
| FR-1 | The app must access the device camera and display a live preview |
| FR-2 | The app must continuously analyze the camera feed for swing motion when in recording mode |
| FR-3 | The app must automatically detect the start of a golf swing (backswing initiation) |
| FR-4 | The app must automatically detect the end of a golf swing (follow-through completion) |
| FR-5 | The app must isolate and extract the video segment containing only the detected swing |
| FR-6 | The app must display a visual indicator (e.g., "Swing Detected!") when a swing is captured |
| FR-7 | The app must support back-angle camera positioning (primary analysis perspective) |

### 4.2 MCP Server Integration

| ID | Requirement |
|----|-------------|
| FR-8 | The system must include an MCP server that interfaces with Claude's Vision API |
| FR-9 | The MCP server must accept video data (base64 encoded) and return analysis results |
| FR-10 | The MCP server must format a golf-specific analysis prompt for Claude |
| FR-11 | The MCP server must parse Claude's response and return structured feedback |
| FR-12 | The MCP server must handle API errors gracefully and return user-friendly error messages |

### 4.3 Feedback Display

| ID | Requirement |
|----|-------------|
| FR-13 | The app must display text-based feedback after each swing analysis |
| FR-14 | Feedback must include 2-4 specific improvement suggestions |
| FR-15 | Feedback must be displayed in a readable format (bullet points or short paragraphs) |
| FR-16 | The app must show a loading state while waiting for analysis results |
| FR-17 | The app must display an error message if analysis fails, with option to retry |

### 4.4 User Interface

| ID | Requirement |
|----|-------------|
| FR-18 | The app must have a single main screen with camera preview and feedback overlay |
| FR-19 | The app must include a "Start Session" button to begin swing detection mode |
| FR-20 | The app must include a "Stop Session" button to exit swing detection mode |
| FR-21 | The app must display current status (Ready, Detecting, Analyzing, Feedback) |

---

## 5. Non-Goals (Out of Scope)

The following features are explicitly **NOT** included in this MVP:

- User authentication or accounts
- Swing history or video storage (videos are discarded after analysis)
- Numerical scores or ratings for swings
- Visual overlays or annotations on swing videos
- Multiple camera angle support (back-angle only)
- Offline analysis capability
- Social features or sharing
- Multiple AI model support (Claude only for MVP)
- Subscription or payment features
- Push notifications
- iPad or tablet-specific layouts

---

## 6. Design Considerations

### 6.1 Screen Layout

**Main Screen (Portrait Orientation):**
```
+---------------------------+
|      Camera Preview       |
|                           |
|                           |
|      [Status Badge]       |
|      "Ready for Swing"    |
|                           |
+---------------------------+
|                           |
|    Feedback Area          |
|    (scrollable)           |
|                           |
|    - Tip 1                |
|    - Tip 2                |
|    - Tip 3                |
|                           |
+---------------------------+
|  [Start/Stop Session]     |
+---------------------------+
```

### 6.2 Status States

| State | Display | Color |
|-------|---------|-------|
| Idle | "Tap Start to Begin" | Gray |
| Ready | "Ready - Take Your Swing" | Green |
| Detecting | "Swing Detected..." | Yellow |
| Analyzing | "Analyzing Your Swing..." | Blue |
| Feedback | "Here's Your Feedback" | Green |
| Error | "Analysis Failed - Tap to Retry" | Red |

---

## 7. Technical Considerations

### 7.1 Platform & Framework

- **Framework:** React Native or Flutter (cross-platform)
- **Recommended:** React Native with Expo for faster development iteration

### 7.2 Swing Detection Approach

For MVP, use a simplified swing detection approach:
- Option A: Use device motion sensors (accelerometer/gyroscope) to detect swing motion
- Option B: Use a lightweight pose detection library (e.g., MediaPipe) to track body movement
- Option C: Simple motion detection based on frame differencing in video

**Recommendation:** Start with Option A (motion sensors) for simplicity, with manual "capture" button as fallback.

### 7.3 MCP Server Architecture

```
Mobile App  -->  MCP Server  -->  Claude Vision API
                    |
                    v
              Prompt Template
              + Video (base64)
```

**MCP Server Tech Stack:**
- Node.js with MCP SDK
- Single endpoint for swing analysis
- Hosted on lightweight infrastructure (e.g., Railway, Render, or AWS Lambda)

### 7.4 Claude Vision API Integration

The MCP server should send a structured prompt to Claude:

```
Analyze this golf swing video and provide feedback.

Focus on:
- Stance and setup
- Backswing mechanics
- Downswing and hip rotation
- Impact position
- Follow-through

Provide 2-4 specific, actionable tips for improvement.
Keep feedback concise and beginner-friendly.
Do not include scores or ratings.
```

### 7.5 Dependencies

- Camera access permission
- Network connectivity (required for analysis)
- Claude API key (stored securely on MCP server)

---

## 8. Success Metrics

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| Swing Detection Rate | 90%+ of valid swings detected | Manual testing with sample swings |
| Analysis Completion | 95%+ of detected swings receive feedback | Log success/failure rate |
| Response Time | Feedback within 15 seconds of swing completion | Measure end-to-end latency |
| Feedback Quality | Feedback is relevant to the swing captured | Manual review of feedback vs. video |
| App Stability | <1% crash rate during sessions | Crash analytics |

---

## 9. Open Questions

1. **Swing Detection Fallback:** If automatic detection fails frequently, should we add a manual "Capture Swing" button as backup?

2. **Video Quality:** What minimum video quality/resolution is required for Claude to provide useful analysis? Need to test with various device cameras.

3. **Prompt Engineering:** The Claude prompt will need iteration based on feedback quality. Should we plan for A/B testing different prompts?

4. **Rate Limiting:** How many swings per session should we allow before rate limiting? (Consider Claude API costs)

5. **Error Recovery:** If the MCP server is unavailable, should the app queue swings for later analysis or simply show an error?

---

## 10. Implementation Phases

### Phase 1: Foundation (This PRD)
- Basic camera preview and recording
- MCP server with Claude integration
- Simple feedback display
- Manual or semi-automatic swing capture

### Phase 2: Polish (Future)
- Improved swing detection accuracy
- Better UI/UX with animations
- Session statistics (swings taken, common feedback themes)

### Phase 3: Expansion (Future)
- Multiple camera angles
- Visual feedback overlays
- Swing history and comparisons

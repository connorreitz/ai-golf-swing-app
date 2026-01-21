## Relevant Files

### Mobile App (React Native/Expo)

- `app.json` - Expo configuration file with app name, permissions, and build settings
- `package.json` - Project dependencies and scripts
- `tsconfig.json` - TypeScript configuration
- `App.tsx` - Main application entry point
- `src/screens/MainScreen.tsx` - Primary screen with camera preview and feedback display
- `src/screens/MainScreen.test.tsx` - Unit tests for MainScreen
- `src/components/CameraPreview.tsx` - Camera preview component with video recording
- `src/components/CameraPreview.test.tsx` - Unit tests for CameraPreview
- `src/components/StatusBadge.tsx` - Status indicator component (Ready, Detecting, Analyzing, etc.)
- `src/components/StatusBadge.test.tsx` - Unit tests for StatusBadge
- `src/components/FeedbackDisplay.tsx` - Component to display swing analysis feedback
- `src/components/FeedbackDisplay.test.tsx` - Unit tests for FeedbackDisplay
- `src/components/SessionButton.tsx` - Start/Stop session button component
- `src/components/SessionButton.test.tsx` - Unit tests for SessionButton
- `src/hooks/useSwingDetection.ts` - Custom hook for swing detection using motion sensors
- `src/hooks/useSwingDetection.test.ts` - Unit tests for useSwingDetection
- `src/hooks/useCamera.ts` - Custom hook for camera and video recording management
- `src/hooks/useCamera.test.ts` - Unit tests for useCamera
- `src/services/api.ts` - API service for communicating with MCP server
- `src/services/api.test.ts` - Unit tests for API service
- `src/context/SessionContext.tsx` - React context for session state management
- `src/context/SessionContext.test.tsx` - Unit tests for SessionContext
- `src/types/index.ts` - TypeScript type definitions
- `src/constants/index.ts` - App constants (status states, colors, API endpoints)
- `src/utils/video.ts` - Video processing utilities (base64 encoding, etc.)
- `src/utils/video.test.ts` - Unit tests for video utilities

### MCP Server

- `server/package.json` - Server dependencies and scripts
- `server/tsconfig.json` - Server TypeScript configuration
- `server/src/index.ts` - MCP server entry point
- `server/src/index.test.ts` - Unit tests for server entry point
- `server/src/handlers/analyzeSwing.ts` - Handler for swing analysis requests
- `server/src/handlers/analyzeSwing.test.ts` - Unit tests for analyzeSwing handler
- `server/src/services/claude.ts` - Claude Vision API integration service
- `server/src/services/claude.test.ts` - Unit tests for Claude service
- `server/src/prompts/swingAnalysis.ts` - Golf swing analysis prompt template
- `server/src/types/index.ts` - Server TypeScript type definitions
- `server/.env.example` - Environment variables template (API keys)

### Notes

- Unit tests should typically be placed alongside the code files they are testing (e.g., `MyComponent.tsx` and `MyComponent.test.tsx` in the same directory).
- Use `npx jest [optional/path/to/test/file]` to run tests. Running without a path executes all tests found by the Jest configuration.
- The MCP server requires a Claude API key stored in environment variables (never commit `.env` files).
- Mobile app requires camera and motion sensor permissions configured in `app.json`.

## Instructions for Completing Tasks

**IMPORTANT:** As you complete each task, you must check it off in this markdown file by changing `- [ ]` to `- [x]`. This helps track progress and ensures you don't skip any steps.

Example:
- `- [ ] 1.1 Read file` → `- [x] 1.1 Read file` (after completing)

Update the file after completing each sub-task, not just after completing an entire parent task.

## Tasks

- [ ] 0.0 Create feature branch
  - [ ] 0.1 Create and checkout a new branch for this feature (`git checkout -b feature/golf-swing-mvp`)

- [ ] 1.0 Project Setup & Configuration
  - [ ] 1.1 Initialize a new Expo project with TypeScript template (`npx create-expo-app@latest --template expo-template-blank-typescript`)
  - [ ] 1.2 Install mobile app dependencies: `expo-camera`, `expo-sensors`, `expo-av`, and `expo-file-system`
  - [ ] 1.3 Create the folder structure: `src/screens`, `src/components`, `src/hooks`, `src/services`, `src/context`, `src/types`, `src/utils`, `src/constants`
  - [ ] 1.4 Configure `app.json` with camera and motion sensor permissions for iOS and Android
  - [ ] 1.5 Create `src/types/index.ts` with TypeScript interfaces for Session, SwingData, FeedbackResponse, and AppStatus
  - [ ] 1.6 Create `src/constants/index.ts` with status states, colors, and API endpoint configuration
  - [ ] 1.7 Initialize the MCP server project in `server/` directory with Node.js and TypeScript
  - [ ] 1.8 Install server dependencies: `@anthropic-ai/sdk`, `@modelcontextprotocol/sdk`, `express`, `cors`, `dotenv`
  - [ ] 1.9 Create `server/.env.example` with required environment variables (ANTHROPIC_API_KEY, PORT)
  - [ ] 1.10 Configure Jest for both mobile app and server testing

- [ ] 2.0 Camera Preview & Video Recording Implementation
  - [ ] 2.1 Create `src/hooks/useCamera.ts` hook to manage camera permissions and state
  - [ ] 2.2 Implement camera permission request flow with user-friendly error handling
  - [ ] 2.3 Create `src/components/CameraPreview.tsx` component with live camera feed display
  - [ ] 2.4 Implement video recording start/stop functionality in the useCamera hook
  - [ ] 2.5 Create `src/utils/video.ts` with function to convert recorded video to base64 format
  - [ ] 2.6 Implement video segment extraction to isolate swing footage (trim to swing duration)
  - [ ] 2.7 Add camera flip functionality (front/back) with back camera as default
  - [ ] 2.8 Write unit tests for useCamera hook and video utilities

- [ ] 3.0 Swing Detection System
  - [ ] 3.1 Create `src/hooks/useSwingDetection.ts` hook using expo-sensors accelerometer/gyroscope
  - [ ] 3.2 Implement swing start detection algorithm (detect backswing initiation based on motion threshold)
  - [ ] 3.3 Implement swing end detection algorithm (detect follow-through completion when motion settles)
  - [ ] 3.4 Add configurable sensitivity thresholds for swing detection tuning
  - [ ] 3.5 Implement a cooldown period between swing detections to prevent false positives
  - [ ] 3.6 Create manual "Capture Swing" button as fallback when auto-detection fails
  - [ ] 3.7 Add visual feedback when swing is detected ("Swing Detected!" indicator)
  - [ ] 3.8 Integrate swing detection with video recording (auto-start/stop recording around swing)
  - [ ] 3.9 Write unit tests for swing detection logic

- [ ] 4.0 MCP Server Development (Claude Vision API Integration)
  - [ ] 4.1 Create `server/src/index.ts` with MCP server initialization and configuration
  - [ ] 4.2 Create `server/src/prompts/swingAnalysis.ts` with the golf-specific analysis prompt template
  - [ ] 4.3 Create `server/src/services/claude.ts` with Claude Vision API client integration
  - [ ] 4.4 Implement video frame extraction from base64 video for Claude Vision API
  - [ ] 4.5 Create `server/src/handlers/analyzeSwing.ts` MCP tool handler for swing analysis
  - [ ] 4.6 Implement request validation (check for valid video data, size limits)
  - [ ] 4.7 Implement response parsing to extract structured feedback from Claude's response
  - [ ] 4.8 Add error handling with user-friendly error messages for API failures
  - [ ] 4.9 Create `server/src/types/index.ts` with request/response type definitions
  - [ ] 4.10 Add request logging for debugging and monitoring
  - [ ] 4.11 Write unit tests for handlers and Claude service (mock API responses)

- [ ] 5.0 Mobile App API Integration & State Management
  - [ ] 5.1 Create `src/context/SessionContext.tsx` with session state (status, feedback, error)
  - [ ] 5.2 Define session state machine: Idle → Ready → Detecting → Analyzing → Feedback → Ready
  - [ ] 5.3 Create `src/services/api.ts` with function to send video to MCP server
  - [ ] 5.4 Implement network connectivity check before API calls
  - [ ] 5.5 Add timeout handling for API requests (15 second timeout as per requirements)
  - [ ] 5.6 Implement retry logic for failed API calls with exponential backoff
  - [ ] 5.7 Connect swing detection completion to automatic API submission
  - [ ] 5.8 Update session state based on API response (success → Feedback, error → Error state)
  - [ ] 5.9 Write unit tests for API service and SessionContext

- [ ] 6.0 Feedback Display UI & User Experience
  - [ ] 6.1 Create `src/components/StatusBadge.tsx` component with all status states and colors
  - [ ] 6.2 Create `src/components/FeedbackDisplay.tsx` with scrollable feedback area
  - [ ] 6.3 Style feedback as bullet points with clear, readable typography
  - [ ] 6.4 Create `src/components/SessionButton.tsx` for Start/Stop session toggle
  - [ ] 6.5 Create `src/screens/MainScreen.tsx` with the complete layout (camera, status, feedback, button)
  - [ ] 6.6 Implement loading state with spinner/animation while analyzing
  - [ ] 6.7 Implement error state with "Tap to Retry" functionality
  - [ ] 6.8 Add smooth transitions between status states
  - [ ] 6.9 Ensure feedback area scrolls properly for longer feedback text
  - [ ] 6.10 Test UI on different screen sizes and orientations (portrait primary)
  - [ ] 6.11 Write unit tests for UI components

- [ ] 7.0 End-to-End Testing & Polish
  - [ ] 7.1 Test complete flow: Start session → Swing detected → Analysis → Feedback displayed
  - [ ] 7.2 Test continuous practice session (multiple swings without restart)
  - [ ] 7.3 Test error scenarios: network failure, API timeout, invalid video
  - [ ] 7.4 Test swing detection accuracy with various swing speeds and styles
  - [ ] 7.5 Verify feedback is displayed within 15 seconds of swing completion
  - [ ] 7.6 Test manual capture fallback when auto-detection fails
  - [ ] 7.7 Test app behavior when camera permissions are denied
  - [ ] 7.8 Verify app stability (no crashes during extended sessions)
  - [ ] 7.9 Test on both iOS and Android devices/simulators
  - [ ] 7.10 Review and optimize video size/quality for API performance
  - [ ] 7.11 Final code review and cleanup of any console logs or debug code
  - [ ] 7.12 Update README with setup instructions and environment configuration

Suggestion: Start with Tasks 1.0 and 4.0 in parallel (one person on mobile, one on server) if working with a team, or do 1.0 → 4.0 → 2.0 → 5.0 → 6.0 → 3.0 → 7.0 to get a working vertical slice early.

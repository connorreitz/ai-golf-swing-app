# AI Golf Swing Analysis
## Technical Architecture Document

---

## 1. System Overview

The AI Golf Swing Analysis system is a modular, event-driven architecture designed to capture golf swings, analyze them using AI models, and deliver feedback to users. The core innovation is the Model Context Protocol (MCP) integration layer, which abstracts AI model interactions and enables flexible model selection.

---

## 2. High-Level Architecture

### 2.1 System Components

| Component | Responsibility |
|-----------|----------------|
| **Mobile Client** | Native iOS/Android app handling UI, video capture, and user interactions |
| **Video Capture Engine** | Records video from device camera with real-time frame buffering |
| **Swing Detection** | Local ML model detecting swing start/end frames; triggers analysis pipeline |
| **MCP Handler** | Routes video/metadata to appropriate AI model via MCP protocol |
| **Backend API** | REST API managing requests, video storage, and request queuing |
| **MCP Server Layer** | Implements MCP protocol; abstracts Claude, GPT, and other LLM APIs |

---

## 3. Model Context Protocol (MCP) Architecture

### 3.1 Purpose

The MCP layer decouples the analysis logic from specific LLM implementations. This enables the system to:

- Switch between Claude, GPT-4, or other models without code changes
- Test multiple models for swing analysis accuracy
- Route requests based on availability, cost, or model specialization

### 3.2 MCP Protocol Flow

1. Backend receives video segment and swing metadata
2. MCP Handler encodes video as base64 and formats analysis prompt
3. Request routed to configured MCP server (Claude, GPT, etc.)
4. MCP server translates request to appropriate model API call
5. Model returns structured feedback on swing mechanics
6. MCP handler parses response and normalizes to standard feedback format
7. Feedback returned to client for display to user

### 3.3 MCP Server Implementations

| Model | Adapter Code | Key Features |
|-------|--------------|--------------|
| Claude | ClaudeAdapter | Vision API, batch processing, prompt engineering |
| GPT-4 | GPTAdapter | Vision Embeddings, function calling |
| Local Model | LocalModelAdapter | On-device inference, low latency |

---

## 4. Data Flow (MVP)

**User Action Sequence:**

1. User taps record → Video Capture Engine starts buffering frames
2. Swing Detection ML model analyzes frame sequence → Detects swing complete
3. Isolated video segment + metadata sent to Backend API
4. Backend queues request and routes to MCP Handler
5. MCP Handler encodes video as base64 + formats prompt
6. Request sent to MCP Server (e.g., Claude, GPT)
7. LLM analyzes swing video and returns JSON feedback
8. Feedback normalized and returned to client
9. Client displays feedback to user
10. User can immediately record another swing (session continues)

---

## 5. Core Modules

### 5.1 Video Capture Engine

**Purpose:** Capture video from device camera with continuous frame buffering for swing detection analysis.

**Key Responsibilities:**

- Initialize device camera in back-angle portrait mode
- Buffer frames at 30 FPS for processing
- Maintain 10-second rolling buffer for historical frame access
- Encode video segments to H.264 codec with AAC audio

### 5.2 Swing Detection Engine

**Purpose:** Detect the start and end points of a golf swing within the video stream to isolate the relevant segment for analysis.

**Algorithm:**

- Uses lightweight pose detection model (TensorFlow Lite or CoreML)
- Detects skeleton keypoints (shoulders, arms, hips) in each frame
- Analyzes velocity vectors to identify backswing initiation
- Detects follow-through completion via pose stabilization
- Triggers analysis pipeline when swing is complete

### 5.3 MCP Handler

**Purpose:** Abstract AI model interactions through the Model Context Protocol, enabling flexible model switching.

**Workflow:**

- Receives video segment and swing metadata from backend
- Encodes video as base64 string for transmission
- Constructs standardized analysis prompt with golf-specific guidance
- Selects appropriate MCP server based on routing policy
- Formats request according to selected model's protocol
- Parses response and normalizes feedback to JSON schema

**Standard Feedback Schema:**

```json
{
  "swing_id": "uuid",
  "timestamp": "ISO8601",
  "analysis": {
    "overall_score": 0-100,
    "mechanics": {
      "backswing": { "score": 0-100, "feedback": "string" },
      "downswing": { "score": 0-100, "feedback": "string" },
      "impact": { "score": 0-100, "feedback": "string" },
      "follow_through": { "score": 0-100, "feedback": "string" }
    },
    "key_improvements": ["string"],
    "positive_notes": ["string"]
  },
  "model_used": "claude|gpt|local"
}
```

### 5.4 Backend API

**Endpoints:**

- `POST /api/v1/swings/analyze` – Submit video segment for analysis
- `GET /api/v1/swings/{id}/feedback` – Retrieve feedback (poll-based MVP)
- `POST /api/v1/health` – Health check for backend availability

---

## 6. Technology Stack

| Layer | Technology |
|-------|------------|
| Mobile (iOS) | Swift, AVFoundation, CoreML, Vision |
| Mobile (Android) | Kotlin, CameraX, TensorFlow Lite, ML Kit |
| Backend | Node.js + Express (or Python + FastAPI) |
| MCP Server | Node.js + MCP SDK (Anthropic/Smithery) |
| Video Storage | AWS S3 or Google Cloud Storage |
| Queue System | AWS SQS or Redis Pub/Sub |
| Database (Future) | PostgreSQL for user data, feedback history |

---

## 7. Security Considerations

- All API communication uses HTTPS with TLS 1.3
- Video data encrypted in transit and at rest (MVP: temporary storage only)
- Rate limiting on API endpoints to prevent abuse
- Request signing for MCP server authentication

---

## 8. Deployment Architecture

### 8.1 MVP Deployment

- **Backend API:** Single instance or lightweight auto-scaling group
- **MCP Server:** Containerized (Docker) for flexible scaling
- **Video Storage:** S3 with lifecycle policies (cleanup after analysis)
- **Queue:** Redis on same instance (single-region deployment)

### 8.2 Scaling Considerations

- Video processing is CPU/IO bottleneck; implement request queuing with workers
- MCP server calls are network I/O bound; implement connection pooling
- Future: Horizontal scaling with multiple MCP server instances

---

## 9. Error Handling & Resilience

- **Swing detection fails:** Prompt user to try again with better lighting
- **MCP server timeout:** Retry with exponential backoff, fallback to alternate model
- **Network unavailable:** Queue request locally, sync when connection restored
- **Video upload fails:** Show retry dialog with automatic retry logic

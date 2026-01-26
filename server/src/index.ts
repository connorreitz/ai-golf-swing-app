import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import express from 'express';
import cors from 'cors';
import { initializeGemini } from './services/gemini';
import { handleAnalyzeSwing, handleMockAnalyzeSwing } from './handlers/analyzeSwing';
import { AnalyzeSwingRequest } from './types';
import { logger } from './services/logger';

// Check for mock mode
const MOCK_MODE = process.env.MOCK_MODE === 'true';

if (MOCK_MODE) {
  logger.info('Running in MOCK MODE - no Gemini API calls will be made');
} else {
  // Validate environment
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_API_KEY) {
    logger.error('GEMINI_API_KEY environment variable is required (or set MOCK_MODE=true)');
    process.exit(1);
  }

  // Initialize Gemini client
  initializeGemini(GEMINI_API_KEY);
}

// Determine mode: MCP (stdio) or HTTP
const mode = process.env.SERVER_MODE || 'http';

if (mode === 'mcp') {
  // MCP Server Mode (stdio transport)
  startMcpServer();
} else {
  // HTTP Server Mode (for mobile app)
  startHttpServer();
}

function startMcpServer(): void {
  logger.info('Starting MCP server (stdio transport)');

  const server = new Server(
    {
      name: 'golf-swing-analyzer',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // List available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
      {
        name: 'analyze_swing',
        description: 'Analyze a golf swing video and provide feedback',
        inputSchema: {
          type: 'object' as const,
          properties: {
            videoBase64: {
              type: 'string',
              description: 'Base64 encoded video of the golf swing',
            },
            mimeType: {
              type: 'string',
              enum: ['video/mp4', 'video/webm', 'video/quicktime'],
              description: 'MIME type of the video (default: video/mp4)',
            },
            sessionId: {
              type: 'string',
              description: 'Optional session ID for tracking',
            },
          },
          required: ['videoBase64'],
        },
      },
    ],
  }));

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name !== 'analyze_swing') {
      throw new Error(`Unknown tool: ${request.params.name}`);
    }

    const rawArgs = request.params.arguments ?? {};
    const analyzeRequest: AnalyzeSwingRequest = {
      videoBase64: typeof rawArgs.videoBase64 === 'string' ? rawArgs.videoBase64 : '',
      mimeType: typeof rawArgs.mimeType === 'string' ? rawArgs.mimeType as AnalyzeSwingRequest['mimeType'] : undefined,
      sessionId: typeof rawArgs.sessionId === 'string' ? rawArgs.sessionId : undefined,
    };

    const result = MOCK_MODE
      ? await handleMockAnalyzeSwing(analyzeRequest)
      : await handleAnalyzeSwing(analyzeRequest);

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  });

  // Start the server
  const transport = new StdioServerTransport();
  server.connect(transport).then(() => {
    logger.info('MCP server connected');
  }).catch((error) => {
    logger.error('Failed to connect MCP server', { error: String(error) });
    process.exit(1);
  });
}

function startHttpServer(): void {
  const PORT = process.env.PORT || 3001;

  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: '30mb' })); // Allow large video payloads

  // Health check endpoint
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Analyze swing endpoint
  app.post('/api/analyze-swing', async (req, res) => {
    try {
      const request: AnalyzeSwingRequest = {
        videoBase64: req.body.videoBase64,
        mimeType: req.body.mimeType,
        sessionId: req.body.sessionId,
      };

      const result = MOCK_MODE
        ? await handleMockAnalyzeSwing(request)
        : await handleAnalyzeSwing(request);

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      logger.error('Unhandled error in /api/analyze-swing', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred',
        },
      });
    }
  });

  // Start server
  app.listen(PORT, () => {
    logger.info(`HTTP server listening on port ${PORT}`);
  });
}

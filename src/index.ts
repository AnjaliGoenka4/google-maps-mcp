#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import open from "open";

// Travel mode type
type TravelMode = "driving" | "walking" | "bicycling" | "transit";

// Tool input interfaces
interface DirectionsInput {
  origin: string;
  destination: string;
  waypoints?: string[];
  travelMode?: TravelMode;
}

interface LocationInput {
  location: string;
  zoom?: number;
}

interface SearchNearbyInput {
  query: string;
  location?: string;
}

// Create the MCP server
const server = new Server(
  {
    name: "google-maps-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Helper function to encode URL parameters
function encodeParam(param: string): string {
  return encodeURIComponent(param);
}

// Build Google Maps directions URL
function buildDirectionsUrl(input: DirectionsInput): string {
  const baseUrl = "https://www.google.com/maps/dir/?api=1";
  const params = new URLSearchParams();

  params.set("origin", input.origin);
  params.set("destination", input.destination);

  if (input.waypoints && input.waypoints.length > 0) {
    params.set("waypoints", input.waypoints.join("|"));
  }

  if (input.travelMode) {
    params.set("travelmode", input.travelMode);
  }

  return `${baseUrl}&${params.toString()}`;
}

// Build Google Maps location URL
function buildLocationUrl(input: LocationInput): string {
  const baseUrl = "https://www.google.com/maps/search/?api=1";
  const params = new URLSearchParams();

  params.set("query", input.location);

  if (input.zoom) {
    // Zoom is handled differently - we use place search which doesn't support zoom directly
    // but the user can zoom manually
  }

  return `${baseUrl}&${params.toString()}`;
}

// Build Google Maps search nearby URL
function buildSearchNearbyUrl(input: SearchNearbyInput): string {
  const baseUrl = "https://www.google.com/maps/search/?api=1";
  const params = new URLSearchParams();

  if (input.location) {
    params.set("query", `${input.query} near ${input.location}`);
  } else {
    params.set("query", input.query);
  }

  return `${baseUrl}&${params.toString()}`;
}

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "open_directions",
        description:
          "Opens Google Maps with directions from an origin to a destination. Supports multiple stops/waypoints along the route and different travel modes (driving, walking, bicycling, transit).",
        inputSchema: {
          type: "object",
          properties: {
            origin: {
              type: "string",
              description: "Starting location (address, place name, or coordinates)",
            },
            destination: {
              type: "string",
              description: "End location (address, place name, or coordinates)",
            },
            waypoints: {
              type: "array",
              items: { type: "string" },
              description: "Optional list of stops/waypoints along the route",
            },
            travelMode: {
              type: "string",
              enum: ["driving", "walking", "bicycling", "transit"],
              description: "Mode of transportation (default: driving)",
            },
          },
          required: ["origin", "destination"],
        },
      },
      {
        name: "open_location",
        description:
          "Opens a specific location in Google Maps. Use this to show a single place, address, or point of interest.",
        inputSchema: {
          type: "object",
          properties: {
            location: {
              type: "string",
              description: "Place name, address, or coordinates to display",
            },
            zoom: {
              type: "number",
              minimum: 1,
              maximum: 21,
              description: "Zoom level (1-21, higher is more zoomed in)",
            },
          },
          required: ["location"],
        },
      },
      {
        name: "search_nearby",
        description:
          "Search for places near a location in Google Maps. Use this to find restaurants, gas stations, hotels, or any other type of place near a specified location.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "What to search for (e.g., 'restaurants', 'gas stations', 'coffee shops')",
            },
            location: {
              type: "string",
              description: "Optional center point for the search (address or place name)",
            },
          },
          required: ["query"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "open_directions": {
        const input = args as unknown as DirectionsInput;

        if (!input.origin || !input.destination) {
          return {
            content: [
              {
                type: "text",
                text: "Error: Both origin and destination are required.",
              },
            ],
          };
        }

        const url = buildDirectionsUrl(input);
        await open(url);

        let message = `Opened Google Maps with directions from "${input.origin}" to "${input.destination}"`;
        if (input.waypoints && input.waypoints.length > 0) {
          message += ` with stops at: ${input.waypoints.join(", ")}`;
        }
        if (input.travelMode) {
          message += ` (${input.travelMode} mode)`;
        }

        return {
          content: [
            {
              type: "text",
              text: message,
            },
          ],
        };
      }

      case "open_location": {
        const input = args as unknown as LocationInput;

        if (!input.location) {
          return {
            content: [
              {
                type: "text",
                text: "Error: Location is required.",
              },
            ],
          };
        }

        const url = buildLocationUrl(input);
        await open(url);

        return {
          content: [
            {
              type: "text",
              text: `Opened Google Maps at "${input.location}"`,
            },
          ],
        };
      }

      case "search_nearby": {
        const input = args as unknown as SearchNearbyInput;

        if (!input.query) {
          return {
            content: [
              {
                type: "text",
                text: "Error: Search query is required.",
              },
            ],
          };
        }

        const url = buildSearchNearbyUrl(input);
        await open(url);

        let message = `Opened Google Maps searching for "${input.query}"`;
        if (input.location) {
          message += ` near "${input.location}"`;
        }

        return {
          content: [
            {
              type: "text",
              text: message,
            },
          ],
        };
      }

      default:
        return {
          content: [
            {
              type: "text",
              text: `Unknown tool: ${name}`,
            },
          ],
        };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text: `Error: ${errorMessage}`,
        },
      ],
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Google Maps MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});

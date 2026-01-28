# Google Maps MCP Server

An MCP (Model Context Protocol) server that integrates with Google Maps. Add locations, get directions, and search for places directly through chat - results open in Google Maps in your browser.

## Features

- **Directions**: Get routes from origin to destination with optional stops/waypoints
- **Multiple Travel Modes**: Driving, walking, bicycling, and public transit
- **Location Search**: Open any location in Google Maps
- **Nearby Search**: Find restaurants, gas stations, coffee shops, etc. near any location

## Prerequisites

- **Node.js** (v18 or higher) - [Download from nodejs.org](https://nodejs.org/)

To check if Node.js is installed:
```bash
node --version
npm --version
```

## Installation

### 1. Build the Project

```bash
cd google-maps-mcp
npm install
npm run build
```

### 2. Install in VS Code

Add the following to your VS Code `settings.json`:

**On macOS/Linux:**
```json
{
  "mcp": {
    "servers": {
      "google-maps": {
        "command": "node",
        "args": ["/Users/anjaligoenka/Desktop/claude-trial/google-maps-mcp/build/index.js"]
      }
    }
  }
}
```

**On Windows:**
```json
{
  "mcp": {
    "servers": {
      "google-maps": {
        "command": "node",
        "args": ["C:\\path\\to\\google-maps-mcp\\build\\index.js"]
      }
    }
  }
}
```

### 3. Restart VS Code

After adding the configuration, restart VS Code to load the MCP server.

## Usage Examples

Once installed, you can use natural language in your AI chat to:

### Get Directions
- "Show me directions from San Francisco to Los Angeles"
- "Get directions from my home to the airport with a stop at Starbucks"
- "Walking directions from Central Park to Times Square"

### Open Locations
- "Open the Eiffel Tower in Google Maps"
- "Show me the location of 1600 Pennsylvania Avenue"

### Search Nearby
- "Find restaurants near Times Square"
- "Search for gas stations near LAX airport"
- "Find coffee shops near me"

## Available Tools

### `open_directions`
Opens Google Maps with turn-by-turn directions.

| Parameter | Required | Description |
|-----------|----------|-------------|
| origin | Yes | Starting location |
| destination | Yes | End location |
| waypoints | No | Array of stops along the route |
| travelMode | No | `driving`, `walking`, `bicycling`, or `transit` |

### `open_location`
Opens a specific location in Google Maps.

| Parameter | Required | Description |
|-----------|----------|-------------|
| location | Yes | Place name, address, or coordinates |
| zoom | No | Zoom level (1-21) |

### `search_nearby`
Searches for places near a location.

| Parameter | Required | Description |
|-----------|----------|-------------|
| query | Yes | What to search for |
| location | No | Center point for the search |

## How It Works

This MCP server uses Google Maps URL API, which requires no API key. When you request directions or locations, it constructs the appropriate Google Maps URL and opens it in your default browser.

## Troubleshooting

### Server not appearing in VS Code
1. Make sure the path in `settings.json` is correct
2. Ensure you ran `npm run build` successfully
3. Restart VS Code completely

### Browser not opening
- Check that you have a default browser set in your system
- On macOS, you may need to grant Terminal/VS Code permission to open URLs

## License

MIT


# CallSphere CLI

CallSphere CLI is a command-line tool to manage agents and call metrics from your backend API.

## Features
- Store API URL configuration
- List all agents
- View statistics overview
- Add new agents
- Update agent status
- Increment handled calls
- Delete agents
- Interactive setup

## Installation

```bash
npm install
npm link
```

After installation, you can run:

```bash
callsphere
cs
```

## Quick Start

```bash
callsphere init
callsphere config:set apiUrl http://localhost:5000
callsphere agents:list
callsphere agents:stats
```

## Commands

### Initialize
```bash
callsphere init
```

### Set config
```bash
callsphere config:set apiUrl http://localhost:5000
```

### Show config
```bash
callsphere config:show
```

### List agents
```bash
callsphere agents:list
```

### View stats
```bash
callsphere agents:stats
```

### Add agent
```bash
callsphere agents:add
```

### Update agent status
```bash
callsphere agent:status <agentId> <available|busy|offline>
```

### Increment calls
```bash
callsphere agent:calls <agentId> <increment>
```

### Delete agent
```bash
callsphere agent:delete <agentId>
```

## Backend API

Required endpoints:

- GET /api/agents
- GET /api/agents/stats/overview
- POST /api/agents
- PATCH /api/agents/:id/status
- PATCH /api/agents/:id/calls
- DELETE /api/agents/:id
- GET /api/health

## Ready for GitHub

1. Extract zip
2. Upload to repository
3. Run npm install
4. Run npm link

## Publish to npm

```bash
npm login
npm publish --access public
```

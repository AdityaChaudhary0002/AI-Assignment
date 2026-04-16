# 🏭 Ridgeway Site Intelligence

Ridgeway Site Intelligence is an AI-first, full-stack industrial incident investigation platform. It provides operations leads with an autonomous, transparent dashboard capable of ingesting raw security signals, deploying virtual drones, running logical investigations, and seamlessly compiling printable morning handoff reports. 

## 🚀 Quick Start (Running Locally)

To launch the development servers, open **two separate terminal windows/tabs** in your environment.

**Terminal 1 (Backend - Agent Orchestration)**
```bash
cd backend
npm install
npm run dev
```

**Terminal 2 (Frontend - Live OS GUI)**
```bash
cd frontend
npm install
npm run dev
```

Once both servers are running, access the dashboard at:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🏗️ Architecture Stack

The platform implements a modern, highly decoupled architecture using TypeScript across the entire monorepo structure.

### 1. Frontend (`/frontend`)
* **Framework:** Next.js (App Router) + React.
* **Styling:** Tailwind CSS + shadcn/ui components wrapper.
* **Core Systems:**
  * **Interactive SVG Topology (`SpatialTopology.tsx`):** A custom built scalable vector layer rendering physical zones, paths, bounds, and live geometric drone routing over dynamic spatial arrays.
  * **AiAnalysisPanel:** Simulates an asynchronous real-time investigation readout supporting Human-in-the-Loop interventions, confidence mapping, "Facts vs Inference" extraction blocks, and uncertainty/missing context boundaries.
  * **Print CSS Hook (`briefing/page.tsx`):** Implements specialized `@media print` tailwind targets to securely flush dark-mode UI tokens dynamically, ensuring perfect physical document printing workflows for executive summary handoffs.

### 2. Backend (`/backend`)
* **Framework:** Express + Node.js.
* **Orchestration Loop (`AgentOrchestrator.ts`):** 
  Built from scratch to seamlessly mimic an LLM Agent reasoning cycle. It acts as the backbone engine handling iteration, observation storage, memory appending, and final summary rendering.
* **Tool Calling System (MCP Protocol):** 
  Extensible architecture using dynamically injected `ToolDefinitions` mapped securely inside a `ToolRegistry.ts`. Tools function entirely independently with strict parameters:
  * `getDronePatrolLogs()`
  * `getNearbyEvents()` 
  * `getBadgeAccessLogs()`

---

## 💡 Workflow Features

1. **Intelligent Ingestion:** Mocks ingestion of thousands of overnight anomalies, plotting strictly relevant high-severity correlated clusters into the investigator GUI.
2. **"Model Context Protocol" Logic Trees:** The AI exposes every internal tool executed during its scan, allowing a shift leader to review specific logs passing through functions like `fn: getBadgeAccessLogs()`.
3. **Dispatch & Trace:** Directly controls virtual physical assets (Security Drones) via coordinate routing loops synced asynchronously backwards from frontend mapping into state logic. 
4. **Final Leadership Handoffs:** Generates auto-locking report pipelines bridging chaotic live-monitoring maps into static "Presentation-Mode" briefing documents intended for multi-tenant projectors or direct PDF exports.

---

> Built exclusively for demonstrating the capabilities of Agentic Architecture and Enterprise Next.js deployment.

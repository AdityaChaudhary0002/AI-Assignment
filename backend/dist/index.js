"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const mockData_1 = require("./data/mockData");
const AgentOrchestrator_1 = require("./agent/AgentOrchestrator");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
const orchestrator = new AgentOrchestrator_1.AgentOrchestrator();
// Main mock root
app.get('/api', (req, res) => {
    res.json({ message: 'Ridgeway Site Intelligence API is running.' });
});
// Operations events
app.get('/api/events', (req, res) => {
    res.json(mockData_1.mockData.events);
});
// Drone logs
app.get('/api/drones', (req, res) => {
    res.json(mockData_1.mockData.droneLogs);
});
// Access badges logs
app.get('/api/access-logs', (req, res) => {
    res.json(mockData_1.mockData.accessBadges);
});
// Site topology / Map data
app.get('/api/site', (req, res) => {
    res.json({
        restrictedZones: mockData_1.mockData.zones,
        paths: mockData_1.mockData.paths
    });
});
// Agent Investigation Workflow
app.post('/api/agent/investigate', async (req, res) => {
    try {
        const rawEvents = req.body.events || mockData_1.mockData.events;
        const investigationTrace = await orchestrator.investigate(rawEvents);
        res.json(investigationTrace);
    }
    catch (error) {
        res.status(500).json({ error: 'Orchestrator failed', details: error.message });
    }
});
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

import express from 'express';
import cors from 'cors';
import { mockData } from './data/mockData';
import { AgentOrchestrator } from './agent/AgentOrchestrator';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const orchestrator = new AgentOrchestrator();

// Main mock root
app.get('/api', (req, res) => {
  res.json({ message: 'Ridgeway Site Intelligence API is running.' });
});

// Operations events
app.get('/api/events', (req, res) => {
  res.json(mockData.events);
});

// Drone logs
app.get('/api/drones', (req, res) => {
  res.json(mockData.droneLogs);
});

// Access badges logs
app.get('/api/access-logs', (req, res) => {
  res.json(mockData.accessBadges);
});

// Site topology / Map data
app.get('/api/site', (req, res) => {
  res.json({
    restrictedZones: mockData.zones,
    paths: mockData.paths
  });
});

// Agent Investigation Workflow
app.post('/api/agent/investigate', async (req, res) => {
  try {
    const rawEvents = req.body.events || mockData.events;
    const investigationTrace = await orchestrator.investigate(rawEvents);
    res.json(investigationTrace);
  } catch (error: any) {
    res.status(500).json({ error: 'Orchestrator failed', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


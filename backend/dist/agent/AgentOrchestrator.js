"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentOrchestrator = void 0;
const ToolRegistry_1 = require("./ToolRegistry");
const SimulatedLLM_1 = require("./SimulatedLLM");
const tools_1 = require("./tools");
class AgentOrchestrator {
    registry;
    llm;
    constructor() {
        this.registry = new ToolRegistry_1.ToolRegistry();
        tools_1.defaultTools.forEach(t => this.registry.register(t));
        this.llm = new SimulatedLLM_1.SimulatedLLM();
    }
    async investigate(rawEvents) {
        // Structured Investigation Trace
        const trace = {
            status: "completed",
            reasoningSteps: [],
            toolCalls: [],
            incidentClusters: [],
            assessments: []
        };
        trace.reasoningSteps.push("Agent Initialized. Receiving raw overnight anomalies.");
        // Simulate Context Setup
        const availableTools = this.registry.getAll();
        let iteration = 0;
        const maxIterations = 10;
        const context = {
            events: rawEvents,
            memory: [] // simulating LLM workspace
        };
        while (iteration < maxIterations) {
            trace.reasoningSteps.push(`Triggering analysis iteration ${iteration + 1}...`);
            const decision = await this.llm.decideNextAction("You are an AI investigator. Look for correlations.", iteration, context, availableTools);
            trace.reasoningSteps.push(`[Agent Thought]: ${decision.thoughts}`);
            if (decision.action === 'finish') {
                trace.reasoningSteps.push("Analysis loop concluded by Agent.");
                break;
            }
            if (decision.action === 'tool_call') {
                const toolName = decision.tool;
                const args = decision.args;
                trace.reasoningSteps.push(`Preparing MCP tool invocation: ${toolName}`);
                try {
                    const result = await this.registry.executeTool(toolName, args);
                    trace.toolCalls.push({
                        tool: toolName,
                        args: args,
                        result: result
                    });
                    context.memory.push(`Result from ${toolName}: ${JSON.stringify(result)}`);
                    trace.reasoningSteps.push(`Successfully ingested data from ${toolName}.`);
                    // If the tool generated the structural summary, map it to the expected output payload.
                    if (toolName === 'generateIncidentSummary') {
                        const cluster = {
                            id: "cluster_alpha",
                            events: args.clusterEventIds || ['evt_001', 'evt_003'],
                            title: "Coordinated Probe: Warehouse Sector"
                        };
                        trace.incidentClusters.push(cluster);
                        trace.assessments.push({
                            clusterId: cluster.id,
                            title: cluster.title,
                            riskLevel: "Critical",
                            confidence: 85,
                            hypothesis: result.hypothesis,
                            uncertainty: result.uncertainty,
                            recommendations: result.recommendations
                        });
                    }
                }
                catch (error) {
                    trace.reasoningSteps.push(`Tool execution failed for ${toolName}: ${error.message}`);
                }
            }
            iteration++;
        }
        return trace;
    }
}
exports.AgentOrchestrator = AgentOrchestrator;

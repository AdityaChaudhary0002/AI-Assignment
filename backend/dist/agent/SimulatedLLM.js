"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SimulatedLLM = void 0;
class SimulatedLLM {
    /**
     * Simulates an LLM parsing the prompt context and utilizing MCP tools.
     */
    async decideNextAction(systemPrompt, iterationCount, context, availableTools) {
        // Simulate latency
        await new Promise(res => setTimeout(res, 500));
        // First Iteration: The LLM reads initial events and decides to look up context
        if (iterationCount === 0) {
            const toolToCall = 'getBadgeAccessLogs';
            return {
                action: 'tool_call',
                thoughts: 'I see a critical badge failure at the Main Warehouse. I should immediately check the badge access logs for this location to trace the credential.',
                tool: toolToCall,
                args: { location: 'Main Warehouse', timeframe: 'recent 4h' }
            };
        }
        if (iterationCount === 1) {
            return {
                action: 'tool_call',
                thoughts: 'The badge was denied. I should cross-reference nearby events to see if someone breached the perimeter around the same time.',
                tool: 'getNearbyEvents',
                args: { location: 'Gate 3', radius: '1km', timeframe: 'past 6h' }
            };
        }
        if (iterationCount === 2) {
            return {
                action: 'tool_call',
                thoughts: 'A fence alert occurred near Gate 3. I will check the drone logs for thermal signatures in that exact area.',
                tool: 'getDronePatrolLogs',
                args: { area: 'Gate 3', timeframe: '01:00-03:00' }
            };
        }
        if (iterationCount === 3) {
            return {
                action: 'tool_call',
                thoughts: 'No human signatures found. I need to assess the technical risk of the Main Warehouse to understand the severity.',
                tool: 'assessRestrictedZoneRisk',
                args: { zone: 'Main Warehouse' }
            };
        }
        if (iterationCount === 4) {
            return {
                action: 'tool_call',
                thoughts: 'Risk is high (maintenance window violation). I will invoke the summary tool to cluster these specific anomalies into a formal report.',
                tool: 'generateIncidentSummary',
                args: { clusterEventIds: ['evt_001', 'evt_003'] }
            };
        }
        // Final Iteration: Complete workflow
        return {
            action: 'finish',
            thoughts: 'I have gathered sufficient context, correlated physical security signals, and generated hypotheses. Proceeding to finalize report.'
        };
    }
}
exports.SimulatedLLM = SimulatedLLM;

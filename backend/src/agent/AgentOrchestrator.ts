import { ToolRegistry } from './ToolRegistry';
import { SimulatedLLM } from './SimulatedLLM';
import { defaultTools } from './tools';

export class AgentOrchestrator {
  private registry: ToolRegistry;
  private llm: SimulatedLLM;

  constructor() {
    this.registry = new ToolRegistry();
    defaultTools.forEach(t => this.registry.register(t));
    this.llm = new SimulatedLLM();
  }

  public async investigate(rawEvents: any[]) {
    // Structured Investigation Trace
    const trace = {
      status: "completed",
      reasoningSteps: [] as string[],
      toolCalls: [] as any[],
      incidentClusters: [] as any[],
      assessments: [] as any[]
    };

    trace.reasoningSteps.push("Agent Initialized. Receiving raw overnight anomalies.");
    
    // Simulate Context Setup
    const availableTools = this.registry.getAll();
    let iteration = 0;
    const maxIterations = 10;
    
    const context = {
      events: rawEvents,
      memory: [] as string[] // simulating LLM workspace
    };

    while (iteration < maxIterations) {
      trace.reasoningSteps.push(`Triggering analysis iteration ${iteration + 1}...`);
      
      const decision = await this.llm.decideNextAction(
        "You are an AI investigator. Look for correlations.", 
        iteration, 
        context, 
        availableTools
      );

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

        } catch (error: any) {
          trace.reasoningSteps.push(`Tool execution failed for ${toolName}: ${error.message}`);
        }
      }

      iteration++;
    }

    return trace;
  }
}

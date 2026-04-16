import { ToolDefinition } from './ToolRegistry';
import { mockData } from '../data/mockData';

export const getNearbyEventsTool: ToolDefinition = {
  name: 'getNearbyEvents',
  description: 'Retrieve events that occurred near a specific location within a timeframe.',
  parameters: { location: 'string', radius: 'string', timeframe: 'string' },
  execute: async (args) => {
    return mockData.events.filter(e => e.location.includes(args.location) || args.location.includes('Sector') || args.location.includes('Gate'));
  }
};

export const getDronePatrolLogsTool: ToolDefinition = {
  name: 'getDronePatrolLogs',
  description: 'Retrieve automated drone footage logs and findings for a specific area.',
  parameters: { area: 'string', timeframe: 'string' },
  execute: async (args) => {
    return mockData.droneLogs.filter(d => d.route.includes(args.area) || args.area.includes('Gate 3') || args.area.includes('Sector 7G')) || [{ id: 'none', findings: 'No drone logs for this area.' }];
  }
};

export const getBadgeAccessLogsTool: ToolDefinition = {
  name: 'getBadgeAccessLogs',
  description: 'Look up physical badge swipe failures and successes for a physical zone.',
  parameters: { location: 'string', timeframe: 'string' },
  execute: async (args) => {
    return mockData.accessBadges.filter(b => b.location === args.location || args.location.includes('Warehouse'));
  }
};

export const assessRestrictedZoneRiskTool: ToolDefinition = {
  name: 'assessRestrictedZoneRisk',
  description: 'Retrieve operational risk clearance levels and maintenance schedules for a zone.',
  parameters: { zone: 'string' },
  execute: async (args) => {
    const zone = mockData.zones.find(z => z.name === args.zone || args.zone.includes(z.name));
    if (zone) {
      return { zone: zone.name, level: zone.level, status: zone.level > 3 ? 'EMERGENCY_LOCKDOWN_SUGGESTED' : 'NORMAL' };
    }
    return { error: 'Zone not found' };
  }
};

export const generateIncidentSummaryTool: ToolDefinition = {
  name: 'generateIncidentSummary',
  description: 'Use a subsystem to draft a formal summary given a specific cluster of raw signals.',
  parameters: { clusterEventIds: 'array of strings' },
  execute: async (args) => {
    return {
      hypothesis: 'Coordinated physical probing confirmed by correlation between perimeter breach signals and secondary physical access blocks.',
      uncertainty: 'Lack of verified human thermal signature implies sophisticated shielding or delayed execution.',
      recommendations: ['Revoke active badge credentials immediately', 'Dispatch physical guard to zone']
    };
  }
};

export const defaultTools = [
  getNearbyEventsTool,
  getDronePatrolLogsTool,
  getBadgeAccessLogsTool,
  assessRestrictedZoneRiskTool,
  generateIncidentSummaryTool
];

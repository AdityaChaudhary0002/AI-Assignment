export const mockData = {
  events: [
    // Cluster 1: Coordinated Probe
    { id: "evt_001", timestamp: "2026-04-16T01:15:00Z", category: "fence_alert", severity: "high", location: "Gate 3", x: 820, y: 150, description: "Motion detected near restricted perimeter.", status: "resolved" },
    { id: "evt_003", timestamp: "2026-04-16T03:45:00Z", category: "badge_failure", severity: "critical", location: "Main Warehouse", x: 400, y: 280, description: "Invalid badge scan (B-4421) attempted during maintenance window.", status: "active" },

    // Cluster 2: Benign / Noise
    { id: "evt_002", timestamp: "2026-04-16T02:30:00Z", category: "vehicle_detection", severity: "info", location: "Parking Area", x: 120, y: 480, description: "Unrecognized vehicle parked after hours.", status: "completed" },

    // Cluster 3: Maintenance Worker Deviation (Moderate)
    { id: "evt_005", timestamp: "2026-04-16T04:05:00Z", category: "badge_failure", severity: "medium", location: "Block C", x: 600, y: 360, description: "Repeated badge failure by authorized employee (E-892).", status: "active" },
    { id: "evt_006", timestamp: "2026-04-16T04:10:00Z", category: "drone_patrol", severity: "medium", location: "Block C", x: 580, y: 390, description: "Thermal anomaly detected near door C-4 by automated patrol.", status: "investigating" },

    // Random Scattered Background Noise
    { id: "evt_007", timestamp: "2026-04-16T00:45:00Z", category: "fence_alert", severity: "info", location: "Gate 1", x: 70, y: 70, description: "Wildlife signature logged at outer fence.", status: "resolved" },
    { id: "evt_008", timestamp: "2026-04-16T02:10:00Z", category: "system_status", severity: "info", location: "Security Office", x: 60, y: 210, description: "Routine server reboot completed.", status: "resolved" }
  ],
  droneLogs: [
    { id: "drn_log_881", droneId: "Unit-Alpha", deployedAt: "2026-04-16T02:30:00Z", returnedAt: "2026-04-16T02:45:00Z", route: "Patrol Route C", findings: "Wildlife detected. No human presence." },
    { id: "drn_log_882", droneId: "Unit-Beta", deployedAt: "2026-04-16T04:06:00Z", returnedAt: "2026-04-16T04:20:00Z", route: "Block C Sweep", findings: "Thermal signature matches standard maintenance personnel profile." }
  ],
  accessBadges: [
    { scanId: "scn_991", badgeId: "B-4421", employee: "Unknown", location: "Main Warehouse", timestamp: "2026-04-16T03:45:00Z", result: "denied", reason: "Invalid zone clearance" },
    { scanId: "scn_992", badgeId: "E-892", employee: "J. Miller", location: "Block C", timestamp: "2026-04-16T04:05:00Z", result: "denied", reason: "Expired shift credential" }
  ],
  zones: [
    { id: "rz_1", name: "Gate 1", x: 50, y: 50, width: 100, height: 100, level: 1 },
    { id: "rz_2", name: "Gate 3", x: 750, y: 50, width: 100, height: 200, level: 2 },
    { id: "rz_3", name: "Block C", x: 500, y: 350, width: 150, height: 150, level: 3 },
    { id: "rz_4", name: "Restricted Storage Yard", x: 700, y: 350, width: 250, height: 200, level: 5, fill: "rgba(220, 38, 38, 0.1)", border: "#ef4444" },
    { id: "rz_5", name: "Main Warehouse", x: 250, y: 150, width: 300, height: 200, level: 4, fill: "rgba(59, 130, 246, 0.05)", border: "#3b82f6" },
    { id: "rz_6", name: "Drone Charging Station", x: 450, y: 50, width: 100, height: 80, level: 2 },
    { id: "rz_7", name: "Security Office", x: 50, y: 200, width: 150, height: 150, level: 1 },
    { id: "rz_8", name: "Parking Area", x: 50, y: 400, width: 300, height: 150, level: 1 }
  ],
  paths: [
    { id: "path_1", name: "Drone Patrol C", path: "M 500 90 L 700 90 L 800 200 L 700 400 L 400 400 L 500 90" }
  ]
};

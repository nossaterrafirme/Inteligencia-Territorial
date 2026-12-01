import type {
  AnalysisRun,
  AuditLogEntry,
  DataSourceRecord,
  LandParcel,
  RegistryEvidence,
  TerritorialAlert,
  UserRole,
} from '../../shared/types.ts';
import { INITIAL_DATA_SOURCES } from '../../shared/dataSources.ts';

class TerritoryStore {
  public sources: DataSourceRecord[] = INITIAL_DATA_SOURCES.map((s) => ({ ...s }));
  public importedParcels: LandParcel[] = [];
  public registryEvidences: RegistryEvidence[] = [];
  public analysisRuns: AnalysisRun[] = [];
  public monitoredTerritories: { id: string; name: string; kind: string; bbox: [number, number, number, number]; addedAt: string }[] = [];
  public alerts: TerritorialAlert[] = [];
  public auditLogs: AuditLogEntry[] = [];

  addAuditLog(role: UserRole, action: string, target: string, details: string): AuditLogEntry {
    const entry: AuditLogEntry = {
      id: `AUD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      role,
      action,
      target,
      details,
    };
    this.auditLogs.unshift(entry);
    if (this.auditLogs.length > 200) {
      this.auditLogs.length = 200;
    }
    return entry;
  }

  recordAnalysisRun(run: AnalysisRun, role: UserRole): void {
    this.analysisRuns.unshift(run);
    if (this.analysisRuns.length > 50) {
      this.analysisRuns.length = 50;
    }
    this.addAuditLog(
      role,
      'ANALYSIS_RUN',
      run.territoryName,
      `Execução ${run.runId} (buffers: ${run.bufferDistancesKm.join(', ')} km; completude ${run.completenessPct}%)`
    );
  }
}

export const territoryStore = new TerritoryStore();

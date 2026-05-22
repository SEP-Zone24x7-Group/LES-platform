export interface AuditLog {
  id: string;
  actorId: string; 	// no FK - intentional (AUD-002) 
  entityType: string;
  entityId: string;
  action: string;
  beforeJson: Record<string, any> | null; // Parsed JSON, null for CREATE actions 
  afterJson: Record<string, any> | null; // Parsed JSON, null for DELETE actions  
  createdAt: string;
}

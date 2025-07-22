export interface Incident {
  org_id: string;
  caller_id?: { name: string; first_name: string } | string;
  title: string;
  description: string;
  service_id?: string;
  servicesubcategory_id?: string;
  impact?: string;
  urgency?: string;
  priority?: string;
  team_id?: string;
  agent_id?: string;
  public_log?: string;
  private_log?: string;
  origin?: string;
}

export interface IncidentResponse {
  code: number;
  message: string;
  objects?: {
    [key: string]: {
      code: number;
      message: string;
      key: string;
      fields: any;
    }
  };
} 
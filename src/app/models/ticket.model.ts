export interface Ticket {
  // Standard iTop fields
  org_id?: string;
  caller_id?: {
    name: string;
    first_name?: string;
    email?: string;
    phone?: string;
  } | string;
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
  
  // Custom fields for La Mundial iTop template
  emailClinica?: string;
  cedulaTitular?: string;
  cedulaPaciente?: string;
  siniestro?: string;
  nomPaciente?: string;
  clinica?: string;
  tipoSolicitud?: string;
  solicitud?: string;

  // Custom fields not directly mapped to iTop
  incident_type?: string;
  location?: string;
}

export interface TicketResponse {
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
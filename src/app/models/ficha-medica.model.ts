import { Ticket } from './ticket.model';

/**
 * FichaMedica represents the data model for the medical form 
 * It extends the base Ticket interface to include additional fields specific to medical forms
 */
export interface FichaMedica extends Ticket {
  // Form-specific fields based on the image provided
  filial?: string;               // FILIAL (dropdown)
  nombreTitular?: string;        // NOMBRE Y APELLIDO DEL TITULAR
  cedulaTitular?: string;        // CEDULA TITULAR
  emailGerente?: string;         // EMAIL DEL GERENTE REGIONAL O COORDINADOR DE ASISTA SOLICITANTE
  telefonoPaciente?: string;     // TELEFONO DEL PACIENTE O ACOMPAÑANTE
  condicionTrabajador?: string;  // CONDICIÓN DEL TRABAJADOR (TITULAR) (dropdown)
  nombrePaciente?: string;       // NOMBRE Y APELLIDO DEL PACIENTE
  cedulaPaciente?: string;       // CÉDULA DEL PACIENTE
  fechaNacimiento?: string;      // fecha de nacimiento
  parentescoPaciente?: string;   // PARENTESCO DEL PACIENTE (dropdown)
  pacienteTitular?: string;      // SI/NO dropdown to indicate if patient is the titular
  diagnostico?: string;          // DIAGNOSTICO
  estado?: string;               // ESTADO (dropdown)
  direccion?: string;            // DIRECCION
  tipoSolicitud?: string;        // TIPO_SOLICITUD (dropdown)
  solicitud?: string;            // SOLICITUD
  
  // Map fields to match the iTop API field names
  emailClinica?: string;         // Same as emailGerente in this form
  clinica?: string;              // Same as filial in this form
  siniestro?: string;            // Additional field that might be required
  nomPaciente?: string;          // Same as nombrePaciente
}

/**
 * Enum to track the form field names and map them to API fields 
 */
export enum FichaMedicaFields {
  FILIAL = 'filial',
  NOMBRE_TITULAR = 'nombreTitular',
  CEDULA_TITULAR = 'cedulaTitular',
  EMAIL_GERENTE = 'emailGerente',
  TELEFONO_PACIENTE = 'telefonoPaciente',
  CONDICION_TRABAJADOR = 'condicionTrabajador',
  NOMBRE_PACIENTE = 'nombrePaciente',
  CEDULA_PACIENTE = 'cedulaPaciente',
  FECHA_NACIMIENTO = 'fechaNacimiento',
  PARENTESCO_PACIENTE = 'parentescoPaciente',
  PACIENTE_TITULAR = 'pacienteTitular',
  DIAGNOSTICO = 'diagnostico',
  ESTADO = 'estado',
  DIRECCION = 'direccion',
  TIPO_SOLICITUD = 'tipoSolicitud',
  SOLICITUD = 'solicitud'
}

export const FILIAL_OPTIONS = [
  'METROPOLITANO',
  'INTEVEP',
  'DEPO - OCCIDENTE (ZULIA)',
  'REGION FAJA',
  'REFINACION ORIENTE',
  'CRP - FALCÓN',
  'DEPO - ORIENTE',
  'PDVSA GAS',
  'REGIÓN CENTRO',
  'MINPET',
  'MEJORADORES - EEMM',
  'PDV MARINA'
];

export const CONDICION_TRABAJADOR_OPTIONS = [
  'ACTIVO',
  'JUBILADO',
  'SOBREVIVIENTE'
];

export const PARENTESCO_PACIENTE_OPTIONS = [
  'CÓNYUGUE',
  'HIJO',
  'PADRE',
  'MADRE',
  'TITULAR'
];

// Dropdown options for pacienteTitular field
export const PACIENTE_TITULAR_OPTIONS = [
  'SI',
  'NO'
];

export const ESTADO_OPTIONS = [
  'Amazonas',
  'Anzoátegui',
  'Apure',
  'Aragua',
  'Barinas',
  'Bolívar',
  'Carabobo',
  'Cojedes',
  'Delta Amacuro',
  'Distrito Capital',
  'Falcón',
  'Guárico',
  'Lara',
  'Mérida',
  'Miranda',
  'Monagas',
  'Nueva Esparta',
  'Portuguesa',
  'Sucre',
  'Táchira',
  'Trujillo',
  'Vargas',
  'Yaracuy',
  'Zulia'
];

export const TIPO_SOLICITUD_OPTIONS = [
  'TRIAJE DE EMERGENCIAS',
  'HOSPITALIZACIÓN PARA TTO MÉDICO',
  'CIRUGÍA PRIORIZADA (CARTA AVAL)',
  'PRE PAGO DE CASA COMERCIAL Y OTROS',
  'AMD',
  'HOME CARE',
  'TRASLADO',
  'ATENCIÓN MÉDICA DE EMERGENCIA',
  'SOLICITUD DE APS - FUERA DE BAREMO',
  'SOLICITUD DE APS - SIN SALDO EN CITAMED',
  'APS priorizado (interconsulta- laboratorios- estudios)',
  'Reembolsos'
];

/**
 * Map from FichaMedica fields to iTop API fields
 */
export const FICHA_MEDICA_TO_ITOP_MAP = {
  emailGerente: 'emailClinica',
  filial: 'clinica',
  nombrePaciente: 'nomPaciente'
}; 
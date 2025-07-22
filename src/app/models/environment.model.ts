/**
 * Interface for form configuration
 */
export interface FormConfig {
  name: string;
  org_id: number;
  caller_id: number;
  service_id: number;
  servicesubcategory_id: number;
  template_id: number;  // Template ID for service_details
  authToken: string;
  disabled?: boolean;   // Optional flag to disable a form
}

/**
 * Interface for authentication configuration
 */
export interface AuthConfig {
  user: string;
  password?: string;
  token: string;
}

/**
 * Interface for client-specific configuration
 */
export interface ClientConfig {
  name: string;
  org_id: number;
  caller_id: number;
  service_id: number;
  servicesubcategory_id: number;
  template_id: number;
  authToken: string;
}

/**
 * Interface for environment configuration
 */
export interface Environment {
  production: boolean;
  itopApi: {
    baseUrl: string;
    version: string;
    auth: AuthConfig;
    useTokenAuth: boolean;
  };
  // Standard form configurations (default)
  formConfigs: {
    [key: string]: FormConfig;
  };
  // Client-specific configurations (optional)
  clientConfigs?: {
    [clientId: string]: FormConfig;
  };
} 
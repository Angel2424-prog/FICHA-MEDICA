import { Environment } from '../app/models/environment.model';

export const environment: Environment = {
  production: true,
  itopApi: {
    baseUrl: 'https://itop.lamundialdeseguros.com/webservices/rest.php',
    version: '1.3',
    auth: {
      user: 'api-prod-user',
      // No password - we only use token authentication
      token: 'dDlzVjZsYVVoMDhSZzBjOU1VRFB6dm41YVVPZ055OUZWWDYrL1Q2NEIxRHFWTFg2c1lGOG82a2crU1FIRWo3VWY2NUZwYTFYUWZDaW44VHlkTkE9' // Replace with your actual production iTop API token
    },
    useTokenAuth: true // IMPORTANT: Must be true to ensure token authentication is used
  },
  // Configuration for different form types
  formConfigs: {
    proveedor: {
      name: 'Proveedor Form',
      org_id: 19,
      caller_id: 314,
      service_id: 234,
      servicesubcategory_id: 617,
      template_id: 3, // Template ID for service_details
      authToken: 'dDlzVjZsYVVoMDhSZzBjOU1VRFB6dm41YVVPZ055OUZWWDYrL1Q2NEIxRHFWTFg2c1lGOG82a2crU1FIRWo3VWY2NUZwYTFYUWZDaW44VHlkTkE9',
      disabled: true // Disable the proveedor form
    }
  },
  // Client-specific configurations for production
  clientConfigs: {
    // PPDVSA specific configuration
    'ppdvsa': {
      name: 'PPDVSA - Ficha Médica (Prod)',
      org_id: 159,
      caller_id: 312,
      service_id: 263,
      servicesubcategory_id: 764,
      template_id: 2,
      authToken: 'dDlzVjZsYVVoMDhSZzBjOU1VRFB6dm41YVVPZ055OUZWWDYrL1Q2NEIxRHFWTFg2c1lGOG82a2crU1FIRWo3VWY2NUZwYTFYUWZDaW44VHlkTkE9' // Use the new token
    },
    // PCVG specific configuration
    'pcvg': {
      name: 'PCVG - Ficha Médica (Prod)',
      org_id: 397,
      caller_id: 868,
      service_id: 232,
      servicesubcategory_id: 615,
      template_id: 10,
      authToken: 'dDlzVjZsYVVoMDhSZzBjOU1VRFB6dm41YVVPZ055OUZWWDYrL1Q2NEIxRHFWTFg2c1lGOG82a2crU1FIRWo3VWY2NUZwYTFYUWZDaW44VHlkTkE9' // Use the new token
    }
  }
}; 
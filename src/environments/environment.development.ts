import { Environment } from '../app/models/environment.model';

export const environment: Environment = {
  production: false,
  itopApi: {
    //QA - Direct URL, no proxy
    baseUrl: 'http://192.168.8.55/webservices/rest.php',
    version: '1.3',
    auth: {
      user: 'PDVSA',
      token: 'Smkvb0JXYzBhSGdqVHRHUlpocko2aWJDVHdKUlUzSDdLemIrSm5hdlRnU2IvZ3Y5cTl5bkdzUDdDdFo1MnkwNjJUSkVCTVVhT3BDZ0pZaklmSWM9' // Token for main access
    },
    useTokenAuth: true // Set to true to use token authentication instead of user/password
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
      authToken: 'Smkvb0JXYzBhSGdqVHRHUlpocko2aWJDVHdKUlUzSDdLemIrSm5hdlRnU2IvZ3Y5cTl5bkdzUDdDdFo1MnkwNjJUSkVCTVVhT3BDZ0pZaklmSWM9',
      disabled: true // Disable the proveedor form
    }
  },
  // Client-specific configurations
  clientConfigs: {
    // PPDVSA specific configuration
    'ppdvsa': {
      name: 'PPDVSA - Ficha Médica (Dev)',
      org_id: 17,
      caller_id: 312,
      service_id: 232,
      servicesubcategory_id: 615,
      template_id: 1,
      authToken: 'Smkvb0JXYzBhSGdqVHRHUlpocko2aWJDVHdKUlUzSDdLemIrSm5hdlRnU2IvZ3Y5cTl5bkdzUDdDdFo1MnkwNjJUSkVCTVVhT3BDZ0pZaklmSWM9'
    },
    // PCVG specific configuration
    'pcvg': {
      name: 'PCVG - Ficha Médica (Dev)',
      org_id: 18,
      caller_id: 313, // Different caller for PCVG
      service_id: 230, // Different service for PCVG
      servicesubcategory_id: 616, // Different subcategory for PCVG
      template_id: 2,
      authToken: 'OXNJb3Q5YVNsMFgzejRkc1VDbFBpbU1GekVGdW1nNU1LQUx4RE56WmpKTFlDUkZ5c1lWOE5lcHBQTkxhTWVtaXJSMUFHYWZsSHFFTVNnd3lxUVk9'
    }
  }
}; 
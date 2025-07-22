import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor() {
    console.log('Auth service initialized');
  }

  /**
   * Gets the API token for the specified form type
   * @param formType The form type to get the token for
   * @returns The API token
   */
  getApiToken(formType: string): string {
    const formConfig = environment.formConfigs[formType];
    if (formConfig) {
      return formConfig.authToken;
    }
    return environment.itopApi.auth.token;
  }
} 
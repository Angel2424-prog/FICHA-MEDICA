import { Injectable, Inject, Optional } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpHeaders,
  HttpResponse
} from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

// Import the token we created in app.config.ts
const HTTP_AUTH_CONFIG = 'HTTP_AUTH_CONFIG';

/**
 * Interceptor for iTop API requests
 * 
 * This interceptor handles:
 * - Setting the correct Content-Type header
 * - Formatting the request body as needed
 * - Ensuring no Basic Authentication headers are added (token auth is used via URL params)
 * - Removing auth_user/auth_pwd parameters from URLs 
 * - Logging request/response details for debugging
 */
@Injectable()
export class ItopApiInterceptor implements HttpInterceptor {

  constructor(
    // Inject our custom config if available
    @Optional() @Inject(HTTP_AUTH_CONFIG) private authConfig: any
  ) {
    console.log('ItopApiInterceptor initialized');
    console.log('Auth config:', this.authConfig || 'No custom auth config');
  }

  /**
   * Helper to remove auth_user/auth_pwd from a URL
   * @param url The URL to clean
   * @returns Cleaned URL without auth_user/auth_pwd parameters
   */
  private cleanAuthParams(url: string): string {
    try {
      const urlObj = new URL(url);
      if (urlObj.searchParams.has('auth_user')) {
        console.error('⚠️ REMOVING auth_user parameter from URL!');
        urlObj.searchParams.delete('auth_user');
      }
      
      if (urlObj.searchParams.has('auth_pwd')) {
        console.error('⚠️ REMOVING auth_pwd parameter from URL!');
        urlObj.searchParams.delete('auth_pwd');
      }
      
      return urlObj.toString();
    } catch (error) {
      console.error('Error cleaning URL params:', error);
      return url;
    }
  }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Only intercept requests to the iTop API
    if (request.url.includes(environment.itopApi.baseUrl)) {
      console.log('🔄 Intercepting API request to:', request.url);
      
      // NEW DEBUGGING: Inspect the original request for issues
      console.log('🔍 INTERCEPTOR INVESTIGATION: Examining original request:');
      console.log('Original URL:', request.url);
      
      // AGGRESSIVE APPROACH: Rather than trying to clean the URL, create a completely new one
      // with only the parameters we explicitly want, discarding any auth_user/auth_pwd
      try {
        const originalUrl = new URL(request.url);
        const baseUrlParts = originalUrl.origin + originalUrl.pathname;
        
        // Create a completely new URL with only the essential parameters we control
        const newUrl = new URL(baseUrlParts);
        
        // Only add the parameters we explicitly want
        if (originalUrl.searchParams.has('version')) {
          newUrl.searchParams.set('version', originalUrl.searchParams.get('version')!);
        }
        
        if (originalUrl.searchParams.has('auth_token')) {
          newUrl.searchParams.set('auth_token', originalUrl.searchParams.get('auth_token')!);
        }
        
        if (originalUrl.searchParams.has('json_data')) {
          newUrl.searchParams.set('json_data', originalUrl.searchParams.get('json_data')!);
        }
        
        // Log old vs new URL
        console.log('ORIGINAL URL WITH ALL PARAMS:', request.url);
        console.log('NEW SANITIZED URL (only allowed params):', newUrl.toString());
        
        // Check if auth_user/auth_pwd were in the original URL
        if (originalUrl.searchParams.has('auth_user') || originalUrl.searchParams.has('auth_pwd')) {
          console.error('🛑 auth_user/auth_pwd were detected in original URL but REMOVED in sanitized URL');
          console.log('Original had auth_user:', originalUrl.searchParams.has('auth_user'));
          console.log('Original had auth_pwd:', originalUrl.searchParams.has('auth_pwd'));
        }
        
        // Format body properly for iTop API
        let body = request.body;
        
        // For debugging only
        if (request.body) {
          if (typeof request.body === 'string') {
            console.log('Request body (string):', request.body);
          } else {
            console.log('Request body (object):', request.body);
            // If the body is not a string and not form data, convert it to x-www-form-urlencoded format
            if (!(request.body instanceof FormData)) {
              const params = new URLSearchParams();
              // Type safe approach to handle unknown request body
              if (typeof request.body === 'object' && request.body !== null) {
                Object.entries(request.body as Record<string, any>).forEach(([key, value]) => {
                  params.set(key, String(value));
                });
                body = params.toString();
                console.log('Converted body to:', body);
              }
            }
          }
        }
        
        // Clone the request with our sanitized URL and exact headers needed for iTop API
        // IMPORTANT: We only set Content-Type and Accept headers, NO Authorization headers
        const apiReq = request.clone({
          url: newUrl.toString(), // Use our completely sanitized URL
          body: body,
          headers: new HttpHeaders({
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': '*/*',
          }),
          // Don't set withCredentials for CORS requests
          withCredentials: false
        });
        
        // Verify our sanitized URL
        console.log('Final request URL:', apiReq.url);
        const finalUrl = new URL(apiReq.url);
        console.log('Final URL params:', Array.from(finalUrl.searchParams.entries()));
        console.log('auth_user in final URL:', finalUrl.searchParams.has('auth_user')); // Should be false
        console.log('auth_pwd in final URL:', finalUrl.searchParams.has('auth_pwd')); // Should be false
        
        // Debug log the response
        return next.handle(apiReq).pipe(
          tap({
            next: (event) => {
              if (event instanceof HttpResponse) {
                console.log('✅ API response status:', event.status);
                console.log('Response body:', event.body);
              }
            },
            error: (error) => {
              console.error('❌ API error intercepted:', error);
              console.error('Error status:', error.status);
              console.error('Error message:', error.message);
              if (error.error) {
                console.error('Error body:', error.error);
              }
            }
          })
        );
      } catch (error) {
        console.error('Error in aggressive URL sanitization, falling back to normal request:', error);
        return next.handle(request);
      }
    }
    
    // Pass through all other requests unchanged
    return next.handle(request);
  }
} 
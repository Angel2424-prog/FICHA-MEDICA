# La Mundial Forms - Sistema de Formularios Médicos

## Descripción General

**La Mundial Forms** es una aplicación web desarrollada en Angular 17+ que proporciona formularios digitales especializados para diferentes clientes de La Mundial de Seguros. La aplicación permite la creación y gestión de fichas médicas con integración directa a la API de iTop para la gestión de tickets y solicitudes.

## 🏗️ Arquitectura de la Aplicación

### Tecnologías Principales
- **Frontend**: Angular 17+ con TypeScript
- **UI Framework**: Angular Material Design
- **Gestión de Estado**: Reactive Forms (Angular)
- **HTTP Client**: Angular HttpClient
- **API Backend**: iTop REST API
- **Autenticación**: Token-based authentication

### Estructura de Carpetas
```
src/
├── app/
│   ├── components/          # Componentes de la aplicación
│   │   ├── ficha-medica-form/   # Formulario principal de ficha médica
│   │   ├── proveedor-form/      # Formulario de proveedores
│   │   └── incident-form/       # Formulario de incidentes
│   ├── services/            # Servicios de la aplicación
│   │   └── itop.service.ts      # Servicio principal para API iTop
│   ├── models/              # Modelos de datos TypeScript
│   │   ├── ficha-medica.model.ts    # Modelo de ficha médica
│   │   ├── environment.model.ts     # Modelo de configuración
│   │   └── ticket.model.ts          # Modelo de tickets
│   ├── guards/              # Guards de Angular para rutas
│   └── interceptors/        # Interceptores HTTP
├── environments/            # Configuraciones de entorno
│   ├── environment.ts           # Configuración de producción
│   └── environment.development.ts  # Configuración de desarrollo
```

## 🔧 Componentes Principales

### 1. FichaMedicaFormComponent
**Ubicación**: `src/app/components/ficha-medica-form/`

**Propósito**: Componente principal que maneja el formulario de ficha médica con configuraciones específicas por cliente.

**Características Clave**:
- ✅ **Configuración por Cliente**: Formularios personalizados según el `clientId` (pcvg, ppdvsa, etc.)
- ✅ **Validación Dinámica**: Validaciones que cambian según el tipo de cliente
- ✅ **Campos Condicionales**: Campos que se muestran/ocultan según el cliente
- ✅ **Carga de Archivos**: Sistema de adjuntos con validación de tamaño y tipo
- ✅ **Títulos Dinámicos**: Títulos de página personalizados por cliente

**Configuraciones Específicas por Cliente**:

#### Cliente PCVG:
- **Título de Página**: "LOGISTIKA"
- **Campo Filial**: Removido del formulario
- **Opciones Específicas**: 
  - Tipos de solicitud personalizados
  - Opciones de paciente titular en mayúsculas
  - Lista de filiales CVG específicas

#### Otros Clientes (PPDVSA, etc.):
- **Título de Página**: "Ficha Médica - La Mundial Forms"
- **Campo Filial**: Presente y requerido
- **Opciones Estándar**: Configuración por defecto

### 2. ItopService
**Ubicación**: `src/app/services/itop.service.ts`

**Propósito**: Servicio principal que maneja toda la comunicación con la API de iTop.

**Funcionalidades**:
- 🔐 **Autenticación por Token**: Seguridad reforzada solo con tokens
- 🌐 **Configuración Multi-Cliente**: Soporte para múltiples configuraciones de cliente
- 📨 **Creación de Tickets**: Mapeo de formularios a tickets de iTop
- 📎 **Carga de Archivos**: Subida de adjuntos a tickets existentes
- 🛡️ **Validación de Seguridad**: Limpieza automática de parámetros de autenticación

## 🌐 Integración con API iTop

### Configuración de Autenticación
```typescript
// Configuración segura solo con tokens
environment.itopApi = {
  baseUrl: 'http://itop.lamundialdeseguros.com/webservices/rest.php',
  version: '1.3',
  auth: {
    user: 'api-prod-user',
    token: 'TOKEN_SEGURO_AQUÍ'
  },
  useTokenAuth: true // CRÍTICO: Solo autenticación por token
}
```

### Mapeo de Campos
El servicio mapea automáticamente los campos del formulario a los campos esperados por iTop:

```typescript
// Mapeo de campos de formulario a iTop
templateValues = {
  nomFilial: fichaMedica.filial,           // Para clientes con filial
  nomTitular: fichaMedica.nombreTitular,
  cedulaTitular: fichaMedica.cedulaTitular,
  emailGerente: fichaMedica.emailGerente,
  condicion: fichaMedica.condicionTrabajador.toUpperCase(),
  pacienteTitular: fichaMedica.pacienteTitular.toUpperCase(),
  // ... más campos
}
```

### Flujo de Creación de Tickets
1. **Validación del Formulario**: Validación en frontend
2. **Preparación de Datos**: Mapeo y transformación de campos
3. **Creación del Ticket**: Llamada a iTop API con configuración específica del cliente
4. **Carga de Archivos**: Si hay adjuntos, se suben después de crear el ticket
5. **Confirmación**: Respuesta al usuario con número de ticket

## 🎯 Configuraciones por Cliente

### Configuración de Entorno
Cada cliente tiene su propia configuración en `environment.ts`:

```typescript
clientConfigs: {
  'ppdvsa': {
    name: 'PPDVSA - Ficha Médica (Prod)',
    org_id: 159,
    caller_id: 312,
    service_id: 263,
    servicesubcategory_id: 764,
    template_id: 2,
    authToken: 'TOKEN_PPDVSA'
  },
  'pcvg': {
    name: 'PCVG - Ficha Médica (Prod)',
    org_id: 18,
    caller_id: 313,
    service_id: 232,
    servicesubcategory_id: 615,
    template_id: 10,
    authToken: 'TOKEN_PCVG'
  }
}
```

### URLs de Cliente
- **PCVG**: `/ficha-medica/pcvg` → Configuración personalizada de PCVG
- **PPDVSA**: `/ficha-medica/ppdvsa` → Configuración personalizada de PPDVSA
- **Genérico**: `/ficha-medica` → Configuración por defecto

## 🔒 Seguridad

### Medidas de Seguridad Implementadas
1. **Solo Autenticación por Token**: No se permiten user/password
2. **Limpieza de URLs**: Eliminación automática de parámetros de autenticación inseguros
3. **Validación de Entrada**: Validación estricta en formularios
4. **Tokens por Cliente**: Cada cliente tiene su propio token de autenticación
5. **Interceptores HTTP**: Validación automática de requests

### Validación de Seguridad
```typescript
// El servicio valida automáticamente las URLs
private validateNoUserPasswordAuth(url: string): string {
  // Bloquea requests con auth_user o auth_pwd
  if (url.includes('auth_user') || url.includes('auth_pwd')) {
    throw new Error('SECURITY VIOLATION: Blocked insecure authentication');
  }
  return url;
}
```

## 📱 Características de UI/UX

### Responsividad
- ✅ **Diseño Móvil**: Optimizado para dispositivos móviles
- ✅ **Angular Material**: Componentes consistentes y accesibles
- ✅ **Layout Dinámico**: Ajuste automático según el cliente

### Validación en Tiempo Real
- ✅ **Validación de Campos**: Feedback inmediato al usuario
- ✅ **Campos Condicionales**: Validación que cambia según el contexto
- ✅ **Mensajes Claros**: Errores descriptivos en español

### Carga de Archivos
- ✅ **Múltiples Formatos**: PDF, DOC, DOCX, JPG, PNG, TXT
- ✅ **Validación de Tamaño**: Máximo 50MB por archivo
- ✅ **Vista Previa**: Lista de archivos seleccionados
- ✅ **Progreso**: Indicador de carga

## 🚀 Instalación y Desarrollo

### Requisitos Previos
- Node.js 18+ (recomendado: versión LTS)
- Angular CLI 17+
- npm o yarn

### Instalación
```bash
# Clonar el repositorio
git clone [URL_DEL_REPOSITORIO]

# Navegar al directorio
cd lamundial-forms/lamundial-forms

# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run start

# Construir para producción
npm run build
```

### Comandos Disponibles
```bash
# Desarrollo
npm run start          # Servidor de desarrollo
npm run build          # Construcción de producción
npm run watch          # Construcción con watch mode
npm run test           # Ejecutar tests unitarios
```

## 🌍 Configuración de Entornos

### Desarrollo vs Producción
- **Desarrollo**: URLs locales, tokens de prueba, logs detallados
- **Producción**: URLs de producción, tokens seguros, logs optimizados

### Variables de Entorno Importantes
```typescript
environment = {
  production: true/false,
  itopApi: {
    baseUrl: 'URL_DE_ITOP_API',
    useTokenAuth: true,    // SIEMPRE true
    auth: {
      token: 'TOKEN_SEGURO'
    }
  },
  clientConfigs: {
    // Configuraciones específicas por cliente
  }
}
```

## 📋 Modelos de Datos

### FichaMedica Model
Modelo principal que define la estructura de una ficha médica:
```typescript
export interface FichaMedica {
  nombreTitular: string;
  cedulaTitular: string;
  emailGerente: string;
  telefonoPaciente: string;
  condicionTrabajador: string;
  filial?: string;              // Opcional para PCVG
  pacienteTitular: string;
  // ... más campos
}
```

## 🔄 Flujo de la Aplicación

1. **Acceso**: Usuario navega a URL específica del cliente
2. **Inicialización**: Componente detecta `clientId` y configura opciones
3. **Formulario**: Usuario completa campos específicos del cliente
4. **Validación**: Sistema valida campos en tiempo real
5. **Envío**: Datos se mapean y envían a iTop API
6. **Confirmación**: Usuario recibe número de ticket generado

## 🐛 Debugging y Logs

### Logs de Desarrollo
- ✅ **Client Detection**: Logs de detección de cliente
- ✅ **Form Validation**: Logs de validación de formularios
- ✅ **API Requests**: Logs detallados de requests a iTop
- ✅ **Error Handling**: Logs de errores con contexto

### Herramientas de Debug
```typescript
// Método de diagnóstico en ItopService
this.itopService.runAuthDiagnostics().subscribe(results => {
  console.log('Diagnóstico de autenticación:', results);
});
```

## 👥 Contribución

### Estructura de Commits
- `feat:` Nueva funcionalidad
- `fix:` Corrección de bugs
- `docs:` Documentación
- `style:` Cambios de estilo
- `refactor:` Refactorización
- `test:` Tests

### Guidelines de Desarrollo
1. Seguir convenciones de Angular
2. Mantener configuraciones específicas por cliente
3. Validar seguridad en cada cambio
4. Documentar cambios en configuraciones
5. Probar con múltiples clientes

## 📞 Soporte

Para soporte técnico o preguntas sobre la aplicación:
- Revisar logs de consola del navegador
- Verificar configuraciones de entorno
- Validar conectividad con iTop API
- Consultar documentación de Angular Material

## 🌐 Configuración para Múltiples Sitios Nginx

### Problema: Misma App, Diferentes Clientes por Dominio

Si tienes **2 sitios nginx apuntando al mismo directorio** de la aplicación Angular pero necesitas que cada sitio muestre diferentes formularios/configuraciones según el dominio, aquí están las soluciones:

### 🎯 **Solución 1: Detección Automática por Dominio (Recomendada)**

La aplicación ahora incluye un servicio `DomainClientService` que automáticamente detecta el cliente basado en el dominio actual.

#### **Configuración de Dominios**

Edita el archivo `src/app/services/domain-client.service.ts`:

```typescript
// Mapeo de dominios completos
private domainClientMap: { [domain: string]: string } = {
  'pcvg.lamundial.com': 'pcvg',
  'logistika.com': 'pcvg',
  'ppdvsa.lamundial.com': 'ppdvsa',
  'ficha-medica.lamundial.com': 'ppdvsa',
  
  // Agrega tus dominios aquí:
  'tu-dominio-pcvg.com': 'pcvg',
  'tu-dominio-ppdvsa.com': 'ppdvsa'
};

// Mapeo de subdominios
private subdomainClientMap: { [subdomain: string]: string } = {
  'pcvg': 'pcvg',
  'logistika': 'pcvg', 
  'ppdvsa': 'ppdvsa',
  'ficha-medica': 'ppdvsa'
};
```

#### **Cómo Funciona**

1. **Usuario accede**: `https://pcvg.lamundial.com` 
2. **Detección automática**: Sistema detecta `clientId = 'pcvg'`
3. **Auto-redirect**: Si va a `/ficha-medica`, se redirige a `/ficha-medica/pcvg`
4. **Formulario específico**: Muestra formulario de PCVG (sin campo filial, título "LOGISTIKA")

#### **Configuración Nginx (Ejemplo)**

```nginx
# Sitio 1: PCVG
server {
    listen 80;
    server_name pcvg.lamundial.com logistika.com;
    
    root /path/to/lamundial-forms/dist/lamundial-forms;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}

# Sitio 2: PPDVSA  
server {
    listen 80;
    server_name ppdvsa.lamundial.com ficha-medica.lamundial.com;
    
    root /path/to/lamundial-forms/dist/lamundial-forms;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

#### **Testing y Debugging**

Usa la página de pruebas para verificar la detección:
```
https://tu-dominio.com/domain-test
```

Esta página muestra:
- ✅ **Dominio detectado**: Qué cliente se detectó
- ✅ **Configuraciones disponibles**: Lista de clientes configurados  
- ✅ **Mapeos actuales**: Dominios y subdominios configurados
- ✅ **Botones de prueba**: Links directos a cada formulario

### 🛠️ **Solución 2: Variables de Entorno por Sitio**

Si prefieres compilaciones separadas para cada sitio:

#### **Crear Entornos Específicos**

```bash
# Crear environment para PCVG
cp src/environments/environment.ts src/environments/environment.pcvg.ts

# Crear environment para PPDVSA  
cp src/environments/environment.ts src/environments/environment.ppdvsa.ts
```

#### **Configurar angular.json**

```json
{
  "configurations": {
    "pcvg": {
      "fileReplacements": [
        {
          "replace": "src/environments/environment.ts",
          "with": "src/environments/environment.pcvg.ts"
        }
      ]
    },
    "ppdvsa": {
      "fileReplacements": [
        {
          "replace": "src/environments/environment.ts", 
          "with": "src/environments/environment.ppdvsa.ts"
        }
      ]
    }
  }
}
```

#### **Comandos de Build**

```bash
# Build para PCVG
ng build --configuration=pcvg --output-path=dist/pcvg

# Build para PPDVSA
ng build --configuration=ppdvsa --output-path=dist/ppdvsa
```

### 🔧 **Solución 3: Parámetros de Query**

Para testing rápido, usa parámetros de URL:

```typescript
// En el constructor del componente
const urlParams = new URLSearchParams(window.location.search);
const forceClient = urlParams.get('client');
if (forceClient) {
  this.clientId = forceClient;
}
```

**URLs de prueba:**
- `https://tu-dominio.com/ficha-medica?client=pcvg`
- `https://tu-dominio.com/ficha-medica?client=ppdvsa`

### 📋 **Solución 4: Configuración por Headers**

Si nginx puede pasar headers personalizados:

#### **Configuración Nginx**

```nginx
location / {
    proxy_set_header X-Client-Type "pcvg";
    try_files $uri $uri/ /index.html;
}
```

#### **Detección en Angular**

```typescript
// En el interceptor HTTP
intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
  const clientHeader = req.headers.get('X-Client-Type');
  // Usar clientHeader para configuración
}
```

### 🚀 **Implementación Recomendada**

#### **Paso 1: Actualizar Dominios**

Edita `src/app/services/domain-client.service.ts` con tus dominios reales:

```typescript
private domainClientMap: { [domain: string]: string } = {
  'tu-pcvg-site.com': 'pcvg',
  'tu-ppdvsa-site.com': 'ppdvsa'
};
```

#### **Paso 2: Verificar Configuración**

1. Accede a `https://tu-dominio.com/domain-test`
2. Verifica que detecte el cliente correcto
3. Prueba los botones de navegación

#### **Paso 3: Deploy y Pruebas**

1. **Build de producción**: `npm run build`
2. **Copiar a ambos sitios nginx**: Mismo directorio `dist/lamundial-forms`
3. **Probar ambos dominios**:
   - `https://pcvg-site.com` → Debe mostrar formulario PCVG
   - `https://ppdvsa-site.com` → Debe mostrar formulario PPDVSA

### 🔍 **Troubleshooting**

#### **Problema: No detecta el cliente**
- ✅ Verifica que el dominio esté en `domainClientMap`
- ✅ Revisa logs en consola del navegador
- ✅ Usa `/domain-test` para debugging

#### **Problema: Formulario incorrecto**
- ✅ Verifica que el `clientId` sea el correcto
- ✅ Revisa configuración en `environment.ts`
- ✅ Confirma que las opciones específicas del cliente estén cargadas

#### **Problema: No redirige automáticamente**  
- ✅ Verifica que el guard `domainRedirectGuard` esté activo
- ✅ Revisa que la ruta `/ficha-medica` tenga el guard configurado
- ✅ Confirma que no haya errores en la detección de dominio

### 💡 **Ventajas de la Solución por Dominio**

✅ **Una sola compilación**: Mismo código para ambos sitios  
✅ **Mantenimiento simple**: Actualizaciones automáticas en ambos sitios  
✅ **Configuración flexible**: Fácil agregar nuevos dominios/clientes  
✅ **Testing fácil**: Página de diagnóstico incluida  
✅ **Backward compatibility**: URLs específicas siguen funcionando  

### 🔧 **Configuración Avanzada**

Para casos más complejos, puedes:

1. **Detectar por IP**: Usar `window.location.hostname` para IPs específicas
2. **Configuración dinámica**: Cargar configuración desde API externa
3. **Multi-tenant**: Soporte para múltiples organizaciones por dominio
4. **Feature flags**: Activar/desactivar características por dominio

---

**Desarrollado para La Mundial de Seguros**  
**Versión**: Angular 17+  
**Última actualización**: [FECHA_ACTUAL]

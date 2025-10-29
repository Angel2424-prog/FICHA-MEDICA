# 🚀 Guía de Deployment para Múltiples Sitios Nginx

## 📋 Resumen

Esta guía te ayuda a configurar **2 sitios nginx diferentes** que apuntan al **mismo directorio** de la aplicación Angular, pero cada uno muestra formularios específicos según el dominio.

## 🎯 Lo que Conseguirás

- **Sitio 1** (`pcvg.ejemplo.com`) → Formulario PCVG (sin campo filial, título "LOGISTIKA")
- **Sitio 2** (`ppdvsa.ejemplo.com`) → Formulario PPDVSA (con campo filial, título estándar)
- **Una sola compilación** → Mismo código, diferentes comportamientos

## 🔧 Paso 1: Configurar Dominios

### Editar Mapeo de Dominios

Archivo: `src/app/services/domain-client.service.ts`

```typescript
private domainClientMap: { [domain: string]: string } = {
  // Reemplaza con tus dominios reales
  'pcvg.tuempresa.com': 'pcvg',
  'logistika.tuempresa.com': 'pcvg',
  'ppdvsa.tuempresa.com': 'ppdvsa',
  'ficha-medica.tuempresa.com': 'ppdvsa',
  
  // Ejemplos locales para testing
  'localhost:4200': 'pcvg', // Para development
  '127.0.0.1:4200': 'ppdvsa'
};
```

## 🏗️ Paso 2: Build de Producción

```bash
# En el directorio del proyecto
cd lamundial-forms
npm run build

# Resultado: dist/lamundial-forms/
```

## 🌐 Paso 3: Configuración Nginx

### Archivo: `/etc/nginx/sites-available/lamundial-forms`

```nginx
# Sitio 1: PCVG/Logistika
server {
    listen 80;
    listen [::]:80;
    
    # Reemplaza con tus dominios reales
    server_name pcvg.tuempresa.com logistika.tuempresa.com;
    
    # Apunta al mismo directorio de build
    root /var/www/lamundial-forms/dist/lamundial-forms;
    index index.html;
    
    # Para Angular SPA
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Headers de seguridad (opcional)
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # Logs específicos para PCVG
    access_log /var/log/nginx/pcvg-access.log;
    error_log /var/log/nginx/pcvg-error.log;
}

# Sitio 2: PPDVSA
server {
    listen 80;
    listen [::]:80;
    
    # Reemplaza con tus dominios reales
    server_name ppdvsa.tuempresa.com ficha-medica.tuempresa.com;
    
    # MISMO directorio que el sitio 1
    root /var/www/lamundial-forms/dist/lamundial-forms;
    index index.html;
    
    # Para Angular SPA
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Headers de seguridad (opcional)
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # Logs específicos para PPDVSA
    access_log /var/log/nginx/ppdvsa-access.log;
    error_log /var/log/nginx/ppdvsa-error.log;
}
```

### Activar Configuración

```bash
# Crear symlink
sudo ln -s /etc/nginx/sites-available/lamundial-forms /etc/nginx/sites-enabled/

# Verificar configuración
sudo nginx -t

# Reload nginx
sudo systemctl reload nginx
```

## 📁 Paso 4: Copiar Archivos

```bash
# Crear directorio
sudo mkdir -p /var/www/lamundial-forms

# Copiar archivos (desde tu directorio de proyecto)
sudo cp -r dist/lamundial-forms/* /var/www/lamundial-forms/dist/lamundial-forms/

# Ajustar permisos
sudo chown -R nginx:nginx /var/www/lamundial-forms
sudo chmod -R 644 /var/www/lamundial-forms
sudo find /var/www/lamundial-forms -type d -exec chmod 755 {} \;
```

## 🧪 Paso 5: Testing

### 1. Testing Local (Desarrollo)

```bash
# Ejecutar servidor local
npm run start

# Acceder en navegador:
# http://localhost:4200/domain-test
```

### 2. Testing de Producción

#### Verificar Detección de Dominio

```bash
# Accede a la página de diagnóstico:
https://pcvg.tuempresa.com/domain-test
https://ppdvsa.tuempresa.com/domain-test
```

**Verifica que muestre:**
- ✅ Cliente detectado correctamente
- ✅ Mapeos de dominio activos
- ✅ Configuraciones disponibles

#### Verificar Formularios

**PCVG (`https://pcvg.tuempresa.com`)**:
- ✅ Título de página: "LOGISTIKA"
- ✅ Campo filial: **AUSENTE**
- ✅ Opciones específicas de PCVG
- ✅ URL final: `/ficha-medica/pcvg`

**PPDVSA (`https://ppdvsa.tuempresa.com`)**:
- ✅ Título de página: "Ficha Médica - La Mundial Forms"
- ✅ Campo filial: **PRESENTE**
- ✅ Opciones estándar
- ✅ URL final: `/ficha-medica/ppdvsa`

## 🔍 Troubleshooting

### Problema: "No detecta el cliente"

**Verificaciones:**

1. **Logs del navegador**:
```javascript
// En consola del navegador
console.log(window.location.hostname);
// Debe coincidir con domainClientMap
```

2. **Archivo de configuración**:
```bash
# Verificar que el archivo tenga tus dominios
grep -n "tuempresa.com" src/app/services/domain-client.service.ts
```

3. **Build actualizado**:
```bash
# Re-build y re-deploy
npm run build
sudo cp -r dist/lamundial-forms/* /var/www/lamundial-forms/dist/lamundial-forms/
```

### Problema: "Muestra formulario incorrecto"

**Verificaciones:**

1. **Configuración de environment**:
```bash
# Verificar configuraciones de cliente
grep -A 10 -B 2 "clientConfigs" src/environments/environment.ts
```

2. **URL actual vs esperada**:
```javascript
// En consola del navegador
console.log(window.location.href);
console.log(window.location.pathname);
```

### Problema: "Error 404 o no carga"

**Verificaciones:**

1. **Nginx status**:
```bash
sudo systemctl status nginx
sudo nginx -t
```

2. **Permisos de archivos**:
```bash
ls -la /var/www/lamundial-forms/dist/lamundial-forms/
```

3. **Logs de nginx**:
```bash
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/pcvg-access.log
sudo tail -f /var/log/nginx/ppdvsa-access.log
```

## 📝 DNS Configuration

### Para Testing Local

Edita `/etc/hosts` (Linux/Mac) o `C:\Windows\System32\drivers\etc\hosts` (Windows):

```
127.0.0.1    pcvg.tuempresa.com
127.0.0.1    ppdvsa.tuempresa.com
```

### Para Producción

Configura tus registros DNS:

```
pcvg.tuempresa.com     A    TU.IP.DEL.SERVIDOR
ppdvsa.tuempresa.com   A    TU.IP.DEL.SERVIDOR
```

## 🔄 Automatización de Deployment

### Script de Deploy

Crear `deploy.sh`:

```bash
#!/bin/bash

echo "🚀 Iniciando deployment..."

# Build
echo "📦 Building application..."
npm run build

# Backup anterior
echo "💾 Creating backup..."
sudo cp -r /var/www/lamundial-forms/dist/lamundial-forms /var/www/lamundial-forms/dist/backup-$(date +%Y%m%d-%H%M%S)

# Deploy nuevo
echo "📁 Deploying new version..."
sudo cp -r dist/lamundial-forms/* /var/www/lamundial-forms/dist/lamundial-forms/

# Permisos
echo "🔧 Setting permissions..."
sudo chown -R nginx:nginx /var/www/lamundial-forms
sudo chmod -R 644 /var/www/lamundial-forms
sudo find /var/www/lamundial-forms -type d -exec chmod 755 {} \;

# Reload nginx
echo "🔄 Reloading nginx..."
sudo systemctl reload nginx

echo "✅ Deployment complete!"
echo "Test URLs:"
echo "- https://pcvg.tuempresa.com/domain-test"
echo "- https://ppdvsa.tuempresa.com/domain-test"
```

```bash
chmod +x deploy.sh
./deploy.sh
```

## ✅ Checklist Final

### Pre-Deploy
- [ ] Dominios configurados en `domain-client.service.ts`
- [ ] Build exitoso: `npm run build`
- [ ] Testing local completado
- [ ] Configuración nginx preparada

### Post-Deploy
- [ ] Archivos copiados correctamente
- [ ] Permisos configurados
- [ ] Nginx reload exitoso
- [ ] Testing de ambos dominios
- [ ] Página `/domain-test` funciona
- [ ] Formularios específicos funcionan
- [ ] Logs sin errores

### Verificación de Funcionalidad
- [ ] **PCVG**: Sin campo filial, título "LOGISTIKA"
- [ ] **PPDVSA**: Con campo filial, título estándar
- [ ] **Auto-redirect**: `/ficha-medica` → `/ficha-medica/{cliente}`
- [ ] **API**: Tickets se crean con configuración correcta

---

**🎉 ¡Deployment Completado!**

Ahora tienes 2 sitios nginx diferentes sirviendo el mismo código Angular, pero con comportamientos específicos según el dominio. 
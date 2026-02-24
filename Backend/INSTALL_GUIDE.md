# 📋 GUÍA DE INSTALACIÓN COMPLETA - Mercado Pago Integration

## Prerequisitos

- Node.js 14+ instalado
- npm o yarn
- MySQL corriendo
- Cuenta de Mercado Pago (sandbox o producción)

---

## 🔧 PASO 1: Clonar el Proyecto

```bash
# Si aún no lo has hecho
git clone https://github.com/FrancoJulianRossi/Trabajo-Final-Integrador.git
cd Trabajo-Final-Integrador/Backend
```

---

## 📦 PASO 2: Instalar Dependencias

```bash
npm install
```

Esto instalará todas las dependencias incluida `mercadopago` v2.1.0 (agregada automáticamente al package.json).

---

## 🔑 PASO 3: Obtener Credenciales de Mercado Pago

### Para Desarrollo (Sandbox)

1. Accede a [https://www.mercadopago.com.ar/developers](https://www.mercadopago.com.ar/developers)
2. Inicia sesión con tu cuenta de Mercado Pago
3. Ve a **"Mis integraciones"** o **"Mi aplicación"**
4. Busca tu aplicación o créala si no existe
5. Copia el **"Access Token"** de la sección Sandbox
6. (Opcional) Copia el Public Key también

### Para Producción

1. Mismo proceso pero usando las credenciales de **Producción**
2. Necesitarás validar tu cuenta y completar datos fiscales

---

## 🔐 PASO 4: Configurar Variables de Entorno

### a) Editar archivo `.env`

El archivo `.env` ya existe, pero necesitas actualizar la credencial de Mercado Pago:

```bash
# Abre .env en tu editor favorito
# En Windows:
notepad .env

# En Mac/Linux:
nano .env
```

### b) Reemplazar la línea de Access Token

Busca esta línea:

```env
MERCADOPAGO_ACCESS_TOKEN=APP_USR_xxxxx_change_this
```

Y reemplazala con tu access token real:

```env
MERCADOPAGO_ACCESS_TOKEN=APP_USR_1234567890123456789012345678901234567890
```

### c) Verificar otras variables (opcional)

```env
# Base de datos (ya debe estar configurada)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=1234
DB_NAME=cinema_DB

# URLs de retorno después del pago (usa localhost en desarrollo)
MERCADOPAGO_SUCCESS_URL=http://localhost:3000/success
MERCADOPAGO_FAILURE_URL=http://localhost:3000/failure
MERCADOPAGO_PENDING_URL=http://localhost:3000/pending
```

### d) Guardar archivo

- **Nano**: `Ctrl + X` → `Y` → `Enter`
- **Notepad**: `Ctrl + S` → Cerrar

---

## 💾 PASO 5: Verificar Base de Datos

### a) Crear base de datos (si no existe)

```sql
CREATE DATABASE cinema_DB;
USE cinema_DB;
```

### b) Migrar modelos con Sequelize

```bash
# Sequelize-typescript debería crear las tablas automáticamente
npm run dev
```

Verifica que no haya errores de conexión a BD.

---

## ✅ PASO 6: Verificar Instalación

### a) Verificar archivos creados

Confirma que existen estos archivos:

```
Backend/
├── src/
│   ├── services/
│   │   └── payment.service.ts ✓
│   ├── controllers/
│   │   └── payment.controller.ts ✓
│   └── routes/
│       └── payment.routes.ts ✓
├── .env ✓
├── .env.example ✓
├── API_REFERENCE.md ✓
├── MERCADOPAGO_INTEGRATION.md ✓
├── QUICK_START_MERCADOPAGO.md ✓
└── FRONTEND_INTEGRATION_EXAMPLES.tsx ✓
```

### b) Verificar que mercadopago esté instalado

```bash
# Debería listar "mercadopago"
npm list mercadopago
```

### c) Verificar sintaxis TypeScript

```bash
npm run build
```

Si hay errores, revisa la línea indicada.

---

## 🚀 PASO 7: Ejecutar en Desarrollo

```bash
# Terminal 1: Compilar TypeScript en watch mode
npm run dev

# O compilar una sola vez
npm run build

# En otra terminal (si compilaste una sola vez)
npm start
```

Deberías ver:

```
API Mock Server running
```

---

## 🧪 PASO 8: Probar Endpoints

### Opción A: Con cURL

```bash
# Crear preferencia de pago
curl -X POST http://localhost:5000/api/payments/create-preference \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "screeningId": 5,
    "seatIds": [1, 2, 3]
  }'
```

Deberías recibir una respuesta como:

```json
{
  "success": true,
  "data": {
    "idReservation": 42,
    "preferenceId": "1234567890",
    "initPoint": "https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=..."
  }
}
```

### Opción B: Con Postman

1. Abre Postman
2. Crea nueva solicitud
3. Tipo: **POST**
4. URL: `http://localhost:5000/api/payments/create-preference`
5. Body → Raw → JSON:

```json
{
  "userId": 1,
  "screeningId": 5,
  "seatIds": [1, 2, 3]
}
```

6. Click **Send**

### Opción C: Con VS Code REST Client

Crea archivo `test.http`:

```http
POST http://localhost:5000/api/payments/create-preference
Content-Type: application/json

{
  "userId": 1,
  "screeningId": 5,
  "seatIds": [1, 2, 3]
}
```

Haz click en "Send Request" encima de POST.

---

## ⚙️ PASO 9: Configurar Webhook en Mercado Pago

### a) Obtener URL pública

En desarrollo, necesitas una URL pública para que Mercado Pago pueda acceder:

**Opción 1: ngrok (Recomendado)**

```bash
# Instalar ngrok (si no lo tienes)
# Windows: choco install ngrok
# Mac: brew install ngrok
# Linux: descargar de https://ngrok.com

# Exponer tu servidor local
ngrok http 5000

# Verás algo como:
# https://abc123.ngrok.io
# Usa esta URL en lugar de http://localhost
```

**Opción 2: IP local + puerto (solo si estás en red local)**

```bash
# Usa tu IP local
# Windows: ipconfig | findstr "IPv4"
# Mac/Linux: ifconfig | grep inet
# Ej: http://192.168.1.100:5000
```

### b) Agregar webhook en Mercado Pago

1. Ve a [https://www.mercadopago.com.ar/developers](https://www.mercadopago.com.ar/developers)
2. Selecciona tu app
3. Webhooks → **Agregar notificación**
4. URL: `https://abc123.ngrok.io/api/payments/webhook`
5. Eventos:
   - ☑ payment.updated
   - ☑ merchant_order.updated
6. Guardar

---

## 🧬 PASO 10: Probar Flujo Completo

### a) Crear preferencia

```bash
curl -X POST http://localhost:5000/api/payments/create-preference \
  -H "Content-Type: application/json" \
  -d '{"userId": 1, "screeningId": 5, "seatIds": [1, 2]}'
```

Guarda el `idReservation` (ej: 42) y el `initPoint`

### b) Verificar estado (Pending)

```bash
curl http://localhost:5000/api/payments/reservation/42
```

Deberías ver: `"status": "Pending"`

### c) Simular pago en Sandbox

1. Copia la URL de `initPoint` en tu navegador
2. Usa tarjeta de prueba: `4111 1111 1111 1111`
3. Código: `123`
4. Fecha: cualquiera futura
5. Nombre: cualquiera
6. Completa el pago

### d) Verificar estado (Approved)

```bash
curl http://localhost:5000/api/payments/reservation/42
```

Deberías ver: `"status": "Approved"` (después de unos segundos)

---

## 📱 PASO 11: Integrar en Frontend

Ver archivo: `FRONTEND_INTEGRATION_EXAMPLES.tsx`

Ejemplo básico:

```typescript
// En tu componente React
const response = await fetch("/api/payments/create-preference", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    userId: currentUser.id,
    screeningId: selectedScreening.id,
    seatIds: selectedSeats.map((s) => s.id),
  }),
});

const { data } = await response.json();
window.location.href = data.initPoint; // Redirigir a Mercado Pago
```

---

## 🔍 PASO 12: Verificación Final

### Checklist:

- ✓ `npm install` ejecutado sin errores
- ✓ `.env` con MERCADOPAGO_ACCESS_TOKEN válido
- ✓ Base de datos MySQL corriendo
- ✓ `npm run dev` o `npm start` ejecutándose
- ✓ Endpoint POST `/api/payments/create-preference` responde
- ✓ Webhook URL configurada en Mercado Pago
- ✓ Puedes crear preferencias y reservas
- ✓ Puedes verificar estados de reservas

---

## 🚨 Problemas Comunes

### Error: "Cannot find module 'mercadopago'"

**Solución:**

```bash
npm install mercadopago
npm install --save
```

### Error: "MERCADOPAGO_ACCESS_TOKEN is undefined"

**Solución:**

1. Verifica que el `.env` tenga la variable
2. Reinicia `npm run dev`
3. Verifica que leas del `process.env`

```typescript
const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
console.log(token); // Debe mostrar tu token
```

### Error: "User not found"

**Solución:**

- Verifica que el usuario con `userId: 1` exista en la BD
- O usa un userId que exista en tu BD

### Error: "Cannot connect to database"

**Solución:**

1. Verifica que MySQL está corriendo
2. Verifica credenciales en `.env`
3. Verifica puerto de MySQL (default: 3306)

### Webhook no se ejecuta

**Solución:**

1. Verifica que usas ngrok u otra URL pública
2. Verifica que la URL esté configurada en Mercado Pago
3. Revisa los logs de Mercado Pago en el dashboard

---

## 📞 Soporte

Si tienes problemas:

1. Revisa los logs en la terminal
2. Lee [MERCADOPAGO_INTEGRATION.md](MERCADOPAGO_INTEGRATION.md)
3. Consulta [API_REFERENCE.md](API_REFERENCE.md)
4. Visita [Documentación Mercado Pago](https://developer.mercadopago.com/es)

---

## 🎯 Próximos Pasos

Después de instalar:

1. ✓ Integra en tu frontend
2. ✓ Prueba con tarjetas de sandbox
3. ✓ Configura URLs reales en `.env`
4. ✓ Obtén credenciales de producción
5. ✓ Cambia ACCESS_TOKEN a producción
6. ✓ Deploy a servidor real
7. ✓ Configura webhook en Mercado Pago con URL real

---

**Versión:** 1.0.0  
**Fecha:** 23/02/2025  
**Estado:** ✅ Listo para usar

# Guía Rápida - Mercado Pago Integration

## ✅ Qué se implementó

✔️ **PaymentService** - Lógica de negocio completa  
✔️ **PaymentController** - Controladores HTTP  
✔️ **PaymentRoutes** - Rutas API (`/api/payments/*`)  
✔️ **Transacciones Sequelize** - Integridad de datos  
✔️ **Webhook Handler** - Notificaciones de Mercado Pago  
✔️ **SDK v2 Mercado Pago** - Última versión integrada

---

## 🚀 Inicio Rápido

### 1. Instalar dependencias

```bash
cd Backend
npm install
```

### 2. Configurar variables de entorno

```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar .env con tus credenciales
# MERCADOPAGO_ACCESS_TOKEN=tu_token_aqui
```

### 3. Ejecutar en desarrollo

```bash
npm run dev
```

---

## 📡 Endpoints Disponibles

| Método | Endpoint                          | Descripción               |
| ------ | --------------------------------- | ------------------------- |
| POST   | `/api/payments/create-preference` | Crear preferencia de pago |
| POST   | `/api/payments/webhook`           | Webhook de Mercado Pago   |
| GET    | `/api/payments/reservation/:id`   | Obtener estado de reserva |
| DELETE | `/api/payments/reservation/:id`   | Cancelar reserva          |

---

## 💳 Ejemplo: Crear Preferencia

```bash
curl -X POST http://localhost:3000/api/payments/create-preference \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "screeningId": 5,
    "seatIds": [1, 2, 3]
  }'
```

**Respuesta:**

```json
{
  "success": true,
  "message": "Preference created successfully",
  "data": {
    "idReservation": 42,
    "preferenceId": "1234567890",
    "initPoint": "https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=..."
  }
}
```

---

## 🔄 Flujo de Pago Completo

```
1. Usuario selecciona asientos
   ↓
2. Frontend hace POST a /api/payments/create-preference
   ↓
3. Backend crea Reservation (Pending) + ReservationSeats
   ↓
4. Backend crea preferencia en Mercado Pago
   ↓
5. Frontend redirige a MP con initPoint
   ↓
6. Usuario paga en Mercado Pago
   ↓
7. MP envía webhook a /api/payments/webhook
   ↓
8. Backend actualiza Reservation status = "Approved"
   ↓
9. Usuario redirigido a /success
```

---

## 🗂️ Estructura de Archivos

```
Backend/
├── src/
│   ├── services/
│   │   └── payment.service.ts ← Lógica de negocio
│   ├── controllers/
│   │   └── payment.controller.ts ← Controladores HTTP
│   ├── routes/
│   │   └── payment.routes.ts ← Definición de rutas
│   └── app.ts ← (Actualizado con rutas)
├── package.json ← (Actualizado con mercadopago)
├── .env.example ← Plantilla de variables
└── MERCADOPAGO_INTEGRATION.md ← Documentación completa
```

---

## 📝 Base de Datos - Estados de Reserva

| Estado      | Significado                     |
| ----------- | ------------------------------- |
| `Pending`   | Esperando pago en Mercado Pago  |
| `Approved`  | Pago confirmado en Mercado Pago |
| `Cancelled` | Reserva cancelada por usuario   |

---

## 🔐 Variables de Entorno Necesarias

```env
MERCADOPAGO_ACCESS_TOKEN=APP_USR_xxxxx  # Obtener de MP Developers
MERCADOPAGO_SUCCESS_URL=http://localhost:3000/success
MERCADOPAGO_FAILURE_URL=http://localhost:3000/failure
MERCADOPAGO_PENDING_URL=http://localhost:3000/pending
```

---

## 🧪 Probar con Sandbox

1. Usa credenciales de **sandbox** de Mercado Pago
2. Tarjetas de prueba:
   - Visa: `4111111111111111` | Código: `123`
   - Mastercard: `5555555555554444` | Código: `123`

---

## 📚 Documentación Completa

Ver archivo: **`MERCADOPAGO_INTEGRATION.md`**

Incluye:

- Detalles técnicos completos
- Flujos detallados
- Manejo de errores
- Recomendaciones de seguridad
- Ejemplos de integración frontend

---

## ⚠️ Requisitos

- Node.js 14+
- TypeScript 5.x
- Express 5.x
- Sequelize 6.37.7+
- Cuenta de Mercado Pago

---

## 🛠️ Compilación para Producción

```bash
npm run build
npm start
```

---

## 📞 Soporte

- [Documentación Mercado Pago](https://developer.mercadopago.com/es)
- [SDK Node.js Mercado Pago](https://github.com/mercadopago/sdk-nodejs)

---

**Estado:** ✅ Implementación Completada  
**Versión:** 1.0.0  
**Fecha:** 23/02/2025

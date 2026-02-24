# Integración de Mercado Pago - Documentación Completa

## Descripción General

Se ha implementado la integración de **Mercado Pago (Checkout Pro)** en el backend Node.js/Express con TypeScript y Sequelize. La solución incluye:

- **PaymentService**: Lógica de negocio para crear preferencias y gestionar reservas
- **PaymentController**: Controladores para manejar peticiones HTTP
- **PaymentRoutes**: Rutas API para los endpoints de pagos
- **Transacciones de Sequelize**: Garantizan integridad transaccional

---

## Estructura de Archivos Creados

```
Backend/src/
├── services/
│   └── payment.service.ts       # Lógica de negocio de pagos
├── controllers/
│   └── payment.controller.ts    # Controladores HTTP
├── routes/
│   └── payment.routes.ts        # Definición de rutas
└── .env.example                 # Variables de entorno (ejemplo)
```

---

## Instalación

### 1. Instalar Dependencia de Mercado Pago

```bash
npm install mercadopago
```

También se agregó automáticamente al `package.json` en la sección de dependencias.

### 2. Configurar Variables de Entorno

Copia el archivo `.env.example` a `.env` y completa las credenciales:

```bash
cp .env.example .env
```

Luego edita `.env` con tus credenciales de Mercado Pago:

```env
MERCADOPAGO_ACCESS_TOKEN=tu_access_token_de_mercadopago
MERCADOPAGO_SUCCESS_URL=https://tudominio.com/success
MERCADOPAGO_FAILURE_URL=https://tudominio.com/failure
MERCADOPAGO_PENDING_URL=https://tudominio.com/pending
```

**Cómo obtener el Access Token:**

1. Accede a [Mercado Pago Developers](https://www.mercadopago.com.ar/developers)
2. Ve a "Credenciales" en tu cuenta
3. Copia el "Access Token" de producción o sandbox

---

## API Endpoints

### 1. Crear Preferencia de Pago

**Endpoint:** `POST /api/payments/create-preference`

**Body:**

```json
{
  "userId": 1,
  "screeningId": 5,
  "seatIds": [1, 2, 3]
}
```

**Response Exitoso (201):**

```json
{
  "success": true,
  "message": "Preference created successfully",
  "data": {
    "idReservation": 42,
    "preferenceId": "1234567890",
    "initPoint": "https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=...",
    "sandboxInitPoint": "https://sandbox.mercadopago.com.ar/checkout/..."
  }
}
```

**Flujo Interno:**

1. Valida que el usuario exista
2. Obtiene el `ticketPrice` de la función (Screening)
3. Valida que todos los asientos existan
4. Crea una transacción de Sequelize
5. Crea un registro en `Reservation` con estado `Pending`
6. Crea los registros en `ReservationSeat` vinculando asientos con la reserva
7. Genera la preferencia en Mercado Pago usando `idReservation` como `external_reference`
8. Confirma la transacción y retorna la información

---

### 2. Webhook de Mercado Pago

**Endpoint:** `POST /api/payments/webhook`

Este endpoint recibe las notificaciones de Mercado Pago cuando cambia el estado del pago.

**Configuración en Mercado Pago:**

1. Ve a [Panel de Desarrollador](https://www.mercadopago.com.ar/developers)
2. En "Mi aplicación" → Selecciona tu aplicación
3. Ve a "Webhooks"
4. Agrega esta URL: `https://tudominio.com/api/payments/webhook`
5. Selecciona los eventos: `payment.updated` y `merchant_order.updated`

**Flujo:**

- Cuando se aprueba el pago, Mercado Pago envía una notificación
- El webhook busca la reserva usando el `external_reference`
- Actualiza el estado de la reserva a `Approved`

**Body esperado de Mercado Pago:**

```json
{
  "type": "payment",
  "data": {
    "id": "20000000",
    "external_reference": "42",
    "status": "approved"
  }
}
```

---

### 3. Obtener Estado de Reserva

**Endpoint:** `GET /api/payments/reservation/:reservationId`

**Response:**

```json
{
  "success": true,
  "data": {
    "idReservation": 42,
    "userId": 1,
    "screeningId": 5,
    "status": "Pending",
    "total": 900,
    "reservationDate": "2025-02-23T...",
    "user": { ... },
    "screening": { ... },
    "reservationSeats": [...]
  }
}
```

---

### 4. Cancelar Reserva

**Endpoint:** `DELETE /api/payments/reservation/:reservationId`

**Response:**

```json
{
  "success": true,
  "message": "Reservation cancelled successfully",
  "data": {
    "idReservation": 42,
    "status": "Cancelled",
    ...
  }
}
```

**Restricciones:**

- Solo puede cancelar reservas con estado `Pending`
- No se pueden cancelar reservas con estado `Approved`

---

## Integración en el Frontend

### Ejemplo de Uso con React:

```typescript
// Crear preferencia
const response = await fetch(
  "https://api.tudominio.com/api/payments/create-preference",
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: currentUser.idUser,
      screeningId: selectedScreening.idScreening,
      seatIds: selectedSeats.map((s) => s.idSeat),
    }),
  }
);

const { data } = await response.json();

// Redirigir a Mercado Pago
window.location.href = data.initPoint;
```

### URL de Retorno:

Después de completar el pago en Mercado Pago, el usuario será redirigido a:

- **Success**: `/success?preference_id=...&external_reference=...`
- **Failure**: `/failure?preference_id=...`
- **Pending**: `/pending?preference_id=...`

En tu frontend puedes verificar el estado de la reserva usando:

```typescript
GET /api/payments/reservation/:reservationId
```

---

## Flujo Completo de Pago

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. Usuario selecciona asientos y hace checkout                  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. POST /api/payments/create-preference                         │
│    - Crea Reservation (estado: Pending)                         │
│    - Crea ReservationSeats                                      │
│    - Crea Preferencia en Mercado Pago                           │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. Redirige a Mercado Pago para pago                            │
│    URL: initPoint o sandboxInitPoint                            │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ 4. Usuario completa pago en Mercado Pago                        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ 5. Mercado Pago envía webhook POST /api/payments/webhook        │
│    - Con status: "approved"                                     │
│    - Con external_reference: idReservation                      │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ 6. PaymentService.approveReservation()                          │
│    - Actualiza Reservation.status = "Approved"                  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ 7. Usuario redirigido a página de éxito                         │
│    Puede consultar el estado con GET /api/payments/reservation/ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Modelos de Base de Datos

### Reservation

```typescript
{
  idReservation: number (PK)
  userId: number (FK)
  screeningId: number (FK)
  status: string ("Pending", "Approved", "Cancelled")
  total: number (cantidad de asientos × ticketPrice)
  reservationDate: Date
}
```

### ReservationSeat

```typescript
{
  reservationId: number(FK);
  seatId: number(FK);
}
```

### Screening

```typescript
{
  idScreening: number (PK)
  movieId: number (FK)
  roomId: number (FK)
  date: Date
  start: Date
  end: Date
  ticketPrice: number (← IMPORTANTE: se usa este precio)
}
```

---

## Transacciones de Sequelize

El `PaymentService` utiliza transacciones para garantizar que:

- Si falla la creación de la preferencia en Mercado Pago, se revierte la reserva y los asientos
- No se crea un registro incompleto en la base de datos

```typescript
const transaction = await sequelize.transaction();
try {
  // Crear Reservation y ReservationSeats
  // Crear preferencia en Mercado Pago
  await transaction.commit();
} catch (error) {
  await transaction.rollback();
  throw error;
}
```

---

## Variables de Entorno Requeridas

```env
# Mercado Pago
MERCADOPAGO_ACCESS_TOKEN=your_access_token

# URLs de retorno (después del pago)
MERCADOPAGO_SUCCESS_URL=http://localhost:3000/success
MERCADOPAGO_FAILURE_URL=http://localhost:3000/failure
MERCADOPAGO_PENDING_URL=http://localhost:3000/pending
```

---

## Pruebas

### Con Sandbox de Mercado Pago

Para probar sin dinero real:

1. Usa tarjetas de prueba proporcionadas por Mercado Pago
2. Access Token de sandbox desde el panel de desarrollador

**Tarjetas de Prueba:**

- Visa: `4111 1111 1111 1111`
- Mastercard: `5555 5555 5555 4444`
- Codigo: `123`, Fecha: cualquiera futura

---

## Manejo de Errores

### Códigos de Respuesta:

| Código | Significado                            |
| ------ | -------------------------------------- |
| 201    | Preferencia creada exitosamente        |
| 200    | Webhook procesado, reserva actualizada |
| 400    | Datos inválidos o incompletos          |
| 404    | Reserva no encontrada                  |
| 500    | Error interno del servidor             |

### Errores Comunes:

**"User not found"**

- Verifica que el `userId` exista en la base de datos

**"Screening not found"**

- Verifica que el `screeningId` exista

**"One or more seats not found"**

- Verifica que todos los `seatIds` existan

**"Cannot cancel an approved reservation"**

- No se pueden cancelar reservas que ya fueron pagadas

---

## Seguridad

### Recomendaciones:

1. **Validar Access Token**: Mercado Pago proporciona un webhook signature que puedes validar
2. **HTTPS obligatorio**: Asegura que todas las URLs sean HTTPS en producción
3. **Validar external_reference**: Verifica que sea un número válido
4. **Rate Limiting**: Implementa rate limiting en los endpoints de pagos
5. **Logging**: Registra todas las transacciones de pago para auditoría

### Ejemplo de Validación de Webhook (Avanzado):

```typescript
import crypto from "crypto";

function validateWebhookSignature(req: Request) {
  const xSignature = req.headers["x-signature"] as string;
  const xRequestId = req.headers["x-request-id"] as string;
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;

  // Construir string a firmar (consultar doc de MP)
  const signature = crypto
    .createHmac("sha256", secret!)
    .update(`id=${xRequestId};request-id=${xRequestId}`)
    .digest("hex");

  return signature === xSignature.split(",")[0];
}
```

---

## Próximas Mejoras

- [ ] Implementar validación de firma de webhook
- [ ] Agregar reintentos automáticos para webhooks fallidos
- [ ] Implementar refunds (devoluciones)
- [ ] Agregar soporte para múltiples monedas
- [ ] Dashboard de transacciones para admin
- [ ] Notificaciones por email de cambios de estado

---

## Contacto y Soporte

Para más información sobre Mercado Pago SDK v2:

- [Documentación Oficial](https://developer.mercadopago.com/es/reference)
- [SDK de Mercado Pago para Node.js](https://github.com/mercadopago/sdk-nodejs)

---

**Implementado por:** Senior Full-Stack Developer  
**Fecha:** 23 de Febrero de 2025  
**Versión:** 1.0.0

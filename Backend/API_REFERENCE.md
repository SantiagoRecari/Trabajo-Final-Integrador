# API Reference - Mercado Pago Payments

## Base URL

```
http://localhost:5000/api (desarrollo)
https://tudominio.com/api (producción)
```

---

## 🟢 POST `/payments/create-preference`

Crea una preferencia de pago en Mercado Pago y registra la reserva.

### Request

```bash
curl -X POST http://localhost:5000/api/payments/create-preference \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "screeningId": 5,
    "seatIds": [1, 2, 3]
  }'
```

### Body Parameters

| Parámetro     | Tipo     | Requerido | Descripción                   |
| ------------- | -------- | --------- | ----------------------------- |
| `userId`      | number   | ✓         | ID del usuario (debe existir) |
| `screeningId` | number   | ✓         | ID de la función/película     |
| `seatIds`     | number[] | ✓         | Array de IDs de asientos      |

### Response (201)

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

### Response Errors

```json
// 400 - Datos inválidos
{
  "message": "Missing or invalid required fields: userId, screeningId, seatIds"
}

// 404 - Usuario no encontrado
{
  "message": "User not found"
}

// 404 - Función no encontrada
{
  "message": "Screening not found"
}

// 404 - Asientos no encontrados
{
  "message": "One or more seats not found"
}

// 500 - Error del servidor
{
  "message": "Internal server error"
}
```

### What Happens Inside

1. ✓ Valida usuario existe
2. ✓ Obtiene ticketPrice de Screening
3. ✓ Crea transacción Sequelize
4. ✓ Crea Reservation (estado: Pending)
5. ✓ Crea registros en ReservationSeat
6. ✓ Genera preferencia en Mercado Pago
7. ✓ Confirma transacción
8. ✓ Retorna URLs para redirigir

---

## 🟢 POST `/payments/webhook`

Webhook que recibe notificaciones de Mercado Pago.

### Configuration en Mercado Pago

1. Dashboard → Developers → Mi aplicación
2. Webhooks → Agregar URL
3. URL: `https://tudominio.com/api/payments/webhook`
4. Eventos: `payment.updated`, `merchant_order.updated`

### Request (desde Mercado Pago)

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

### Response (200)

```json
{
  "success": true,
  "message": "Webhook processed successfully"
}
```

### Flow

- Cuando status = "approved" → Actualiza Reservation.status = "Approved"
- Otros estados → Se registran en logs
- Siempre responde 200 a Mercado Pago

---

## 🟡 GET `/payments/reservation/:reservationId`

Obtiene el estado actual de una reserva.

### Request

```bash
curl http://localhost:5000/api/payments/reservation/42
```

### Path Parameters

| Parámetro       | Tipo   | Descripción      |
| --------------- | ------ | ---------------- |
| `reservationId` | number | ID de la reserva |

### Response (200)

```json
{
  "success": true,
  "data": {
    "idReservation": 42,
    "userId": 1,
    "screeningId": 5,
    "status": "Pending",
    "total": 900,
    "reservationDate": "2025-02-23T10:30:00.000Z",
    "createdAt": "2025-02-23T10:30:00.000Z",
    "updatedAt": "2025-02-23T10:30:00.000Z",
    "user": {
      "idUser": 1,
      "name": "Juan Pérez",
      "email": "juan@example.com"
    },
    "screening": {
      "idScreening": 5,
      "date": "2025-02-25",
      "start": "2025-02-25T20:00:00.000Z",
      "end": "2025-02-25T22:00:00.000Z",
      "ticketPrice": 300
    },
    "reservationSeats": [
      {
        "reservationId": 42,
        "seatId": 1,
        "seat": {
          "idSeat": 1,
          "row": 5,
          "column": 10,
          "type": "Standard"
        }
      }
    ]
  }
}
```

### Response Errors

```json
// 404 - Reserva no encontrada
{
  "message": "Reservation not found"
}

// 400 - ID inválido
{
  "message": "Reservation ID is required"
}
```

---

## 🔴 DELETE `/payments/reservation/:reservationId`

Cancela una reserva pendiente.

### Request

```bash
curl -X DELETE http://localhost:5000/api/payments/reservation/42
```

### Path Parameters

| Parámetro       | Tipo   | Descripción                 |
| --------------- | ------ | --------------------------- |
| `reservationId` | number | ID de la reserva a cancelar |

### Response (200)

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

### Response Errors

```json
// 404 - Reserva no encontrada
{
  "message": "Reservation with ID 42 not found"
}

// 400 - Reserva ya aprobada
{
  "message": "Cannot cancel an approved reservation"
}

// 400 - ID faltante
{
  "message": "Reservation ID is required"
}
```

### Restrictions

- ❌ No puedes cancelar reservas "Approved"
- ✓ Solo puedes cancelar "Pending"
- ✓ Una vez cancelada no se puede revertir

---

## 📊 Status Flow Diagram

```
┌─────────────┐
│   Pending   │  ← Inicial (esperando pago en MP)
└──────┬──────┘
       │
       ├──→ [Pago Aprobado] ──→ ┌──────────┐
       │                        │ Approved │
       │                        └──────────┘
       │
       └──→ [Usuario Cancela] ──→ ┌───────────┐
                                  │ Cancelled │
                                  └───────────┘
```

---

## 💰 Cálculo del Total

```
Total = cantidad_asientos × ticketPrice

Ejemplo:
- screeningId = 5
- Screening.ticketPrice = 300
- seatIds = [1, 2, 3]
- total = 3 × 300 = 900
```

---

## 🔐 Validaciones

### En Backend (automáticas)

- [x] userId existe
- [x] screeningId existe
- [x] Todos los seatIds existen
- [x] No hay duplicados de asientos

### En Frontend (recomendadas)

- [ ] Validar que userId > 0
- [ ] Validar que screeningId > 0
- [ ] Validar seatIds.length > 0
- [ ] Validar seatIds.length <= 10 (máximo)
- [ ] Validar Array.isArray(seatIds)

---

## 📈 Flujo Completo de Compra

```
USUARIO                    FRONTEND              BACKEND           MERCADO PAGO
   │                          │                    │                    │
   │──1. Select Seats─────────→│                    │                    │
   │                          │                    │                    │
   │←─2. Show Cart────────────│                    │                    │
   │                          │                    │                    │
   │──3. Click "Pay"─────────→│                    │                    │
   │                          │──4. POST /        │                    │
   │                          │   create-pref────→│                    │
   │                          │                    │──5. Create TX──────│
   │                          │                    │──6. Create Res.────│
   │                          │                    │──7. Create MP Pref─→│
   │                          │←─8. initPoint─────│←──(preferenceId)   │
   │                          │                    │                    │
   │←─9. Redirect────────────────────────────────────────────────────→│
   │                          │                    │                    │
   │──10. Complete Payment────────────────────────→│                    │
   │                          │                    │                    │
   │←─11. Redirect Success────────────────────────────────────────────│
   │                          │                    │                    │
   │                          │                    │←─12. Webhook──────│
   │                          │                    │   (approved)       │
   │                          │                    │──13. Update Status─│
   │                          │                    │                    │
   │──14. GET /reservation────→│                    │                    │
   │←─15. Status: Approved─────│                    │                    │
   │                          │                    │                    │
```

---

## 🧪 Test en Postman

### 1. Create Preference

```
POST http://localhost:5000/api/payments/create-preference
Content-Type: application/json

{
  "userId": 1,
  "screeningId": 5,
  "seatIds": [1, 2]
}
```

### 2. Get Reservation Status

```
GET http://localhost:5000/api/payments/reservation/42
```

### 3. Cancel Reservation

```
DELETE http://localhost:5000/api/payments/reservation/42
```

---

## 🚀 Headers Recomendados

```
Content-Type: application/json
Authorization: Bearer YOUR_JWT_TOKEN (si implementas auth)
User-Agent: MiApp/1.0
```

---

## 📝 Logs Recomendados

```typescript
// En payment.service.ts
console.log(`Preference created: ${mpPreference.id}`);
console.log(`Reservation ${idReservation} created with total: ${total}`);
console.log(`Reservation ${externalReference} approved via webhook`);

// En payment.controller.ts
console.error("Error creating preference:", error);
console.error("Error handling Mercado Pago webhook:", error);
```

---

## ⚡ Performance Tips

1. **Índices en BD:**

   ```sql
   CREATE INDEX idx_reservation_user ON reservations(userId);
   CREATE INDEX idx_reservation_screening ON reservations(screeningId);
   CREATE INDEX idx_reservation_status ON reservations(status);
   ```

2. **Caching de Screening:**

   - Cache ticketPrice por screeningId para no querir a BD cada vez

3. **Validación de Asientos:**
   - Implementar sistema de bloqueo para evitar sobreventa

---

## 🔗 Recursos Externos

- [Documentación Mercado Pago](https://developer.mercadopago.com/es)
- [SDK Node.js](https://github.com/mercadopago/sdk-nodejs)
- [Tarjetas de Prueba](https://developer.mercadopago.com/es/tools/sandbox)

---

**Versión:** 1.0.0  
**Última actualización:** 23/02/2025

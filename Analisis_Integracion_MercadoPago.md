# Análisis de requerimientos e implementación propuesta: Mercado Pago

## 1) Estado actual del proyecto

### Backend
- Ya existe una integración base con endpoints para crear preferencia, webhook, consulta y cancelación.
- `PaymentService.createPreference` crea una reserva `Pending`, registra asientos y genera la preferencia en Mercado Pago con `external_reference = idReservation`.
- El webhook actual asume que `external_reference` y `status` llegan en `req.body.data`, pero en la práctica Mercado Pago normalmente envía el **ID del recurso** y se debe consultar la API de MP para confirmar estado real.

### Frontend
- El flujo de compra actual confirma reserva localmente con `createBooking`.
- No está acoplado todavía al flujo Checkout Pro (`init_point` + redirección + retorno + polling de estado).

## 2) Requerimientos funcionales (mínimos)

1. **Crear orden de pago**
   - Entrada: usuario autenticado, función, asientos.
   - Salida: `preferenceId`, `initPoint`, `idReservation`.

2. **Redirección a Checkout Pro**
   - Frontend redirige al `initPoint`.

3. **Confirmación de pago confiable**
   - Backend valida el pago con API Mercado Pago usando `paymentId` del webhook.
   - Actualiza reserva a `Approved` sólo si `payment.status = approved`.

4. **Manejo de fallos**
   - Si pago `rejected/cancelled`, mantener `Pending` con timeout o pasar a `Cancelled` según política.

5. **Consulta de estado para UX**
   - Frontend consulta `/payments/reservation/:id` para mostrar “pendiente / aprobado / cancelado”.

6. **Idempotencia**
   - Repetición de webhook no debe cambiar consistencia (actualización segura si ya está `Approved`).

## 3) Requerimientos no funcionales

- **Seguridad**: no confiar en el body del webhook sin consultar MP.
- **Trazabilidad**: guardar `paymentId`, `merchantOrderId`, `statusDetail`, timestamps.
- **Resiliencia**: webhook responde rápido (200) y procesa con lógica robusta.
- **Escalabilidad**: desacoplar confirmación de pago y liberación de asientos por expiración.
- **Observabilidad**: logs estructurados por `reservationId`, `paymentId`, `external_reference`.

## 4) Gaps detectados en la implementación actual

1. **Webhook incompleto**
   - Falta consulta a API de Mercado Pago para verificar pago.
   - Riesgo de aprobar reservas por payload no confiable.

2. **Falta de metadata de conciliación**
   - `Reservation` no parece persistir `paymentId`/`paymentStatus` para auditoría.

3. **Política de expiración no explicitada**
   - Reservas `Pending` podrían bloquear asientos indefinidamente.

4. **Falta de integración frontend real a Checkout Pro**
   - Flujo de UI no usa `create-preference` + redirección.

5. **Concurrencia de asientos**
   - Debe reforzarse lock transaccional de asientos para doble venta en alta simultaneidad.

## 5) Diseño técnico recomendado (fullstack)

## 5.1 Backend (arquitectura)

### A. Crear preferencia (sincrónico)
- Validar disponibilidad de asientos con transacción y lock (según motor DB).
- Crear reserva `Pending` + `expiresAt` (ej. 10–15 min).
- Crear preferencia MP con:
  - `external_reference = reservation.id`
  - `notification_url` server-to-server
  - `back_urls` (`success`, `failure`, `pending`)
  - `auto_return = approved` (si aplica)
- Persistir `preferenceId`.

### B. Webhook (asíncrono y confiable)
- Recibir evento (`payment`, `merchant_order`, etc.).
- Extraer `data.id`.
- Consultar API MP (`/v1/payments/{id}`) con access token.
- Obtener `status`, `external_reference`, `transaction_amount`, `currency_id`.
- Validar:
  - `external_reference` existe
  - monto y moneda coinciden con reserva
- Si `approved`:
  - transición atómica `Pending -> Approved`
  - registrar `paidAt` y datos de conciliación
- Si no aprobado:
  - registrar estado, no aprobar asientos.
- Idempotencia por `paymentId` y estado final.

### C. Expiración/cancelación de pendientes
- Job periódico (cron/queue worker) que cancele `Pending` vencidas y libere asientos.

### D. Endpoint de estado para frontend
- `GET /payments/reservation/:id` retorna estado de negocio amigable para UI.

## 5.2 Modelo de datos sugerido

Agregar campos en `reservations` o tabla `payments`:
- `preferenceId` (string)
- `paymentId` (string, unique nullable)
- `paymentStatus` (pending/approved/rejected/...)
- `paymentStatusDetail` (string)
- `paymentMethodId` (string)
- `paidAt` (datetime)
- `expiresAt` (datetime)
- `webhookLastPayload` (json, opcional para auditoría)

## 5.3 Frontend (UX/flujo)

1. Usuario selecciona asientos.
2. Front llama `POST /api/payments/create-preference`.
3. Backend responde `{ idReservation, initPoint }`.
4. Front redirige a `initPoint`.
5. MP redirige a `success|failure|pending` con query params.
6. Front en página de retorno hace polling a `GET /api/payments/reservation/:id` cada 2–3s por 30–60s.
7. Muestra resultado final y fallback “estamos procesando” si webhook aún no impactó.

## 6) Plan de implementación por fases

### Fase 1 (rápida, alto impacto)
- Corregir webhook para verificar pago contra API MP.
- Persistir `preferenceId` + `paymentId` + `paymentStatus`.
- Idempotencia y validación de monto.

### Fase 2
- Integrar frontend real a `create-preference` + redirección + páginas de retorno.
- Polling de estado y mensajes UX.

### Fase 3
- Expiración automática de `Pending`.
- Métricas, alertas y dashboard operativo.

### Fase 4
- Reembolsos y contracargos (si aplica a negocio).

## 7) Criterios de aceptación (DoD)

- [ ] Reserva sólo pasa a `Approved` si MP confirma `approved` vía API.
- [ ] Reintentos de webhook no generan duplicados.
- [ ] Doble click/duplicado de compra no duplica asientos.
- [ ] Pagos rechazados no confirman reserva.
- [ ] Flujo frontend cubre success/failure/pending con mensajes claros.
- [ ] Logs permiten reconstruir trazabilidad completa de una compra.

## 8) Riesgos y mitigaciones

- **Webhook tardío** → polling + estado “procesando”.
- **Doble venta de asiento** → lock/constraint transaccional + expiración.
- **Errores de red con MP** → reintentos controlados y cola de compensación.
- **Datos inconsistentes** → validación de monto/moneda/external_reference.

## 9) Recomendación final (como senior fullstack)

Iría por una estrategia **event-driven mínima pero robusta**:
- Checkout Pro para time-to-market.
- Webhook + verificación server-to-server obligatoria.
- Estados de reserva explícitos y auditables.
- Front con UX resiliente a asincronía real del pago.

Con esto evitás falsas aprobaciones, mejorás soporte operativo y dejás base lista para evolucionar a antifraude, refunds y reporting financiero sin rehacer el flujo principal.

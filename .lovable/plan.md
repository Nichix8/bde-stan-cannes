# Eventos + entradas QR y tienda del buzo BDE

## 1. Hub de eventos (/evenements)
- Lista de eventos reales (empieza con el After Class del jueves 15 de octubre, sin inventar nada más): fecha, lugar, aforo, plazas restantes.
- Cada evento tiene **tarifas por lotes** (opcional): "Early Bird", "Normal", etc., con precio, cupo y fecha límite. Si no hay lotes, una tarifa única.
- Reserva solo para alumnos conectados y validados. El aforo lo controla la base: imposible pasarse aunque dos personas reserven al mismo tiempo.
- Estado de cada entrada: **Reservada (pago pendiente) -> Pagada -> Usada**. Mientras no haya pago en línea, el admin marca "Pagada" a mano o por importación del xlsx.

## 2. Entrada con QR (alumno)
- Página "Mis entradas" con un QR por entrada pagada.
- **QR dinámico**: el código cambia cada 30 segundos (firmado en el servidor), así una captura de pantalla reenviada deja de servir rápido.
- Brillo/pantalla completa para facilitar el escaneo en la puerta.

## 3. Escáner (admin)
- Página /admin/scanner que abre la cámara del teléfono y lee el QR.
- Respuesta inmediata y grande: **Válida** (nombre, clase, tarifa) / **Ya usada** (con hora) / **No pagada** / **Inválida o expirada**.
- Al validar, la entrada pasa a "Usada" una sola vez (protegido en la base). Contador de entradas en la puerta.

## 4. Tienda del buzo (/boutique)
- Selector de talla (XS a XXL), color si hay varios, y **apodo para la espalda** (límite de caracteres, sin caracteres raros, vista previa tipográfica sobre una silueta simple, sin imágenes IA).
- Pedido guardado por alumno; el alumno ve su **tracker**: Pagado -> En producción -> Listo para retirar -> Retirado.
- Admin: tabla de pedidos, cambio de estado por lote, export CSV/XLSX (el export "Commande de pulls" existente se conecta a estos pedidos reales).

## 5. Pagos: opciones (a decidir más adelante)
Por ahora: importación del xlsx que me mandes para marcar entradas/pedidos como pagados.

| Opción | Ventajas | Límites |
|---|---|---|
| **HelloAsso** | Gratis para asociaciones francesas, muy usado por BDE, maneja entradas y tienda | Requiere que el BDE sea asociación registrada; integración por webhook |
| **Stripe integrado de Lovable** | Pago con tarjeta directo en el sitio, sin cuenta previa, modo test inmediato | Comisión por transacción, requiere plan Pro |
| **SumUp / Lydia Pro** | Bueno para cobrar en mano en la puerta o en el pasillo | Sin integración automática: se concilia por xlsx |
| **Solo xlsx / manual** | Cero costo, ya funciona con esta versión | Trabajo manual del admin |

Recomendación: HelloAsso si el BDE es asociación ley 1901; si no, Stripe.

## 6. Navegación
- Agregar "Événements" y "Boutique" al menú y al rail; "Mes billets" y "Mes commandes" en el menú de cuenta.
- Estados vacíos honestos ("Aucun événement publié pour l'instant").

## Detalles técnicos
- Tablas nuevas en el proyecto externo (SQL idempotente en docs/supabase-auth-setup.sql, aplicado con la Management API): `events`, `ticket_tiers` (price_cents, quota, sales_end), `tickets` (status reserved/paid/used/cancelled, used_at, used_by), `hoodie_products`, `hoodie_orders` (size, nickname, status, created_at).
- RLS: alumno ve/crea solo lo suyo y solo si `is_approved`; admin vía `has_role`. Reserva por función `reserve_ticket(tier_id)` security definer con bloqueo de fila para el aforo.
- QR: token HMAC (ticket_id + ventana de 30 s) generado por `createServerFn` con un secreto `TICKET_QR_SECRET`; validación y paso a "used" por `createServerFn` que verifica admin y hace un UPDATE condicional (`status='paid'`) para evitar doble entrada.
- Librerías: `qrcode` (generar), `@zxing/browser` o `html5-qrcode` (escanear, cargado solo en cliente).
- Importación xlsx con `xlsx` ya instalado: emparejar por email + evento/pedido, vista previa antes de aplicar.
- Tests: aforo no se supera, QR expirado rechazado, entrada no se valida dos veces, transiciones de estado del buzo, validación del apodo.

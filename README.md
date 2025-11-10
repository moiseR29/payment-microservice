# Payment Microservice

Microservicio de pagos escrito en TypeScript y Node 18, siguiendo principios de Clean Architecture y DDD. Integra las pasarelas de Stripe y Mercado Pago y persiste todos los estados de los pagos en PostgreSQL.

## Características

- Node 18 + Express.
- Estructura en capas (Dominio, Aplicación, Infraestructura).
- Integración con Stripe (Payment Intents) y Mercado Pago (Checkout Pro).
- Persistencia de pagos y estados en PostgreSQL.
- Webhooks para actualización de estados.
- Docker y docker-compose para despliegue local.

## Requisitos

- Docker y docker-compose.
- Claves de Stripe y Mercado Pago.

## Configuración

1. Copia `.env.example` a `.env` y actualiza las variables con tus credenciales reales.
2. Construye los contenedores:

   ```bash
   docker-compose build
   ```

3. Inicia los servicios:

   ```bash
   docker-compose up
   ```

4. La API estará disponible en `http://localhost:3000/api` y la base de datos en el puerto `5432`.

## Endpoints principales

- `POST /api/payments` crea un nuevo pago.
- `GET /api/payments/:id` devuelve la información de un pago.
- `POST /api/webhooks/stripe` webhook para Stripe.
- `POST /api/webhooks/mercadopago` webhook para Mercado Pago.

Para pruebas locales de webhooks puedes usar herramientas como `stripe cli` o `ngrok`.

## Scripts disponibles

- `npm run dev` inicia el servidor en modo desarrollo con recarga.
- `npm run build` compila a JavaScript.
- `npm start` inicia la versión compilada.
- `npm run lint` ejecuta ESLint.

## Estructura de carpetas

- `src/domain`: Entidades y contratos del dominio.
- `src/application`: Casos de uso y DTOs.
- `src/infrastructure`: Adaptadores (HTTP, repositorios, pasarelas).
- `src/config`: Configuración de entorno.
- `src/database`: Scripts SQL.

## Notas

- Asegúrate de configurar correctamente los webhooks en Stripe y Mercado Pago apuntando a tu endpoint `/api/webhooks/...`.
- En producción utiliza un gestor de secretos y no montes `.env.example` como archivo de configuración.


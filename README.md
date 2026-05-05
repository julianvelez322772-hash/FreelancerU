# FreelanceU — Marketplace de Servicios Freelance Estudiantil

Prototipo funcional del sistema FreelanceU, desarrollado como parte del Entregable #2 del curso de Diseño de Sistemas de Información.

## Integrantes
- Julian David Velez Arango
- Jeison David Olaya Ariza

## Docente
- Anibal Antonio Torres Cañas

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + Tailwind CSS |
| Backend | Node.js + Express |
| Base de datos | SQLite (desarrollo) / PostgreSQL (producción) |
| Autenticación | JWT + bcrypt |
| Almacenamiento | Local (desarrollo) / AWS S3 (producción) |

## Historias de Usuario Implementadas (MVP)

- **HU-01**: Registro de usuario con correo institucional (.edu.co)
- **HU-02**: Publicación de servicio (Gig) con imágenes
- **HU-03**: Contratación de servicio con pago en escrow

## Patrones de Diseño Aplicados

1. **State** — Ciclo de vida de la Orden (Pendiente → EnProgreso → EnRevisión → Completada)
2. **Observer** — Sistema de notificaciones (EventBus + observadores)
3. **Strategy** — Estrategia de pago (Stripe, MercadoPago)
4. **Factory Method** — Creación de usuarios por rol (Freelancer/Cliente)
5. **Singleton** — Conexión a base de datos

## Principios SOLID

Los cinco principios SOLID se aplican en el diseño del backend:
- **S** — Cada servicio tiene una única responsabilidad
- **O** — Nuevos estados/pasarelas/notificaciones se añaden sin modificar código existente
- **L** — Freelancer y Cliente sustituyen a Usuario sin alterar comportamiento
- **I** — Interfaces segregadas (IEstrategiaPago, IEstadoOrden, IObservadorEvento)
- **D** — Servicios dependen de abstracciones, no de implementaciones concretas

## Instalación y Ejecución

### Requisitos previos
- Node.js 18+
- npm 9+

### Backend

```bash
cd backend
npm install
npm run dev
```

El servidor arranca en `http://localhost:3001`

### Frontend

```bash
cd frontend
npm install
npm start
```

La aplicación arranca en `http://localhost:3000`

## Estructura del Proyecto

```
freelanceu/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuración y conexión BD (Singleton)
│   │   ├── controllers/     # Controladores REST
│   │   ├── middleware/       # Autenticación JWT
│   │   ├── models/          # Modelos de datos
│   │   ├── patterns/        # Patrones de diseño (State, Observer, Strategy, Factory)
│   │   ├── routes/          # Rutas Express
│   │   └── services/        # Servicios de negocio
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/      # Componentes reutilizables
│   │   ├── context/         # Context API (autenticación)
│   │   ├── pages/           # Páginas principales
│   │   └── services/        # Llamadas a la API
│   └── package.json
└── README.md
```

## Arquitectura C4

Los diagramas de arquitectura C4 (Contexto, Contenedores, Componentes, Código) están disponibles en la carpeta `/docs` y en los enlaces editables del documento de entrega.

## Licencia

Proyecto académico — Todos los derechos reservados © 2026

# Chill Together

![License](https://img.shields.io/badge/License-MIT-yellow.svg)
![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.0-green)
![React](https://img.shields.io/badge/React-18-blue)
![Node.js](https://img.shields.io/badge/Node.js-18-green)
![Supabase](https://img.shields.io/badge/Supabase-2.0-blue)
![WebRTC](https://img.shields.io/badge/WebRTC-1.0-purple)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.0-blue)

## Overview

Chill Together is a cutting-edge, real-time video chat and collaboration platform designed for seamless communication in both personal and professional settings. Built with a robust full-stack architecture, it combines the power of Spring Boot for the backend, React for the frontend, and Supabase for scalable database and real-time features. Whether you're hosting virtual meetings, casual hangouts, or team collaborations, Chill Together provides high-quality video, instant messaging, and intuitive room management—all secured with modern best practices.

This project emphasizes scalability, security, and user experience, making it suitable for deployment in production environments. It supports peer-to-peer video calls via WebRTC, real-time messaging over WebSockets, and integrates PostgreSQL with row-level security for data integrity.

## 🌟 Key Features

- **Real-time Video Conferencing**: Leverage WebRTC for low-latency, high-definition video and audio streams. Supports multiple participants with adaptive bitrate for varying network conditions. Features include screen sharing, mute/unmute controls, and participant video toggling.
  
- **Instant Messaging with History**: Send and receive text messages in real-time using WebSockets. Messages are persisted in the database with timestamps, sender info, and room context. Includes message editing, deletion, and emoji support for enhanced interaction.

- **Dynamic Room Management**: Easily create public or private rooms with customizable settings (e.g., max participants, password protection). Users can join via invite links or search. Rooms support persistent history and admin controls for moderation.

- **Secure User Authentication**: Implement JWT-based login with multi-factor authentication via OTP (one-time passwords) sent to email or phone. Registration includes email verification, and sessions are managed with refresh tokens for security.

- **Advanced Security Measures**: Comprehensive protection including rate limiting to prevent abuse, CORS policies for frontend-backend isolation, input sanitization to avoid injections, and HTTPS enforcement. Database uses Row-Level Security (RLS) to ensure users only access their data.

- **Responsive and Themed UI**: A mobile-first design built with Tailwind CSS, supporting dark and light themes via React Context. Intuitive components for video grids, chat panels, and controls ensure accessibility across devices.

- **Scalable and Performant Architecture**: Designed for horizontal scaling with microservices patterns. Includes in-memory caching (Caffeine), async processing for heavy tasks, and monitoring endpoints for health checks and metrics.

- **Real-time Database Integration**: Powered by Supabase's PostgreSQL with real-time subscriptions for live updates on messages, room joins, and participant status. Custom functions and triggers handle complex logic like message notifications.

- **Additional Enhancements**: Built-in logging, error handling with user-friendly messages, internationalization readiness (i18n), and PWA support for offline capabilities.

## 🏗️ System Architecture

Chill Together follows a client-server architecture with real-time bidirectional communication. The backend handles API requests, authentication, and business logic, while the frontend manages UI state and peer connections. Supabase acts as the data layer for persistence and real-time syncing.

### High-Level Diagram

```mermaid
graph TD
    A[User Browser] -->|HTTP/WebSocket| B[React Frontend]
    B -->|WebRTC| C[Peer Connections]
    B -->|API Calls| D[Spring Boot Backend]
    D -->|WebSocket| E[Real-time Events]
    D -->|SQL Queries| F[Supabase PostgreSQL]
    F -->|Real-time Subscriptions| B
    G[External Services] --> D
```

### Backend (Spring Boot 3.0 with Java 17)

- **Core Framework**: Spring Boot for RESTful APIs, dependency injection, and auto-configuration.
- **Security Layer**: Spring Security with JWT filters, custom authentication entry points, and OAuth2 compatibility.
- **Real-time Communication**: STOMP over WebSocket for chat and signaling; WebRTC for media streams.
- **Data Access**: Spring Data JPA for ORM, integrated with Supabase via JDBC.
- **Performance Optimizations**: Caffeine for second-level caching of frequent queries (e.g., user sessions), async executors for non-blocking I/O.
- **Monitoring and Health**: Actuator endpoints for `/health`, `/metrics`, and custom indicators (e.g., database connectivity, WebSocket status). Prometheus integration for observability.
- **Configuration**: YAML-based properties with profiles for dev/prod environments.

Key classes include [`ChillTogetherApplication.java`](backend/src/main/java/com/chilltogether/ChillTogetherApplication.java), controllers for auth/rooms/chat, and services for business logic.

### Frontend (React 18 with Vite)

- **Build Tool**: Vite for fast development and hot module replacement.
- **UI Framework**: Tailwind CSS for utility-first styling, with custom components like Button, Card, and VideoGrid.
- **State Management**: React Context for themes, auth, and room state; useReducer for complex interactions.
- **Real-time Features**: Supabase client for subscriptions; WebRTC service for peer-to-peer media.
- **Routing**: React Router for pages like Home, Auth, and Room.
- **Hooks and Utils**: Custom hooks (e.g., [`useCommon.js`](frontend/src/hooks/useCommon.js)) for shared logic; helpers for formatting and validation.

Components are organized in [`src/components`](frontend/src/components/), with pages in [`src/pages`](frontend/src/pages/).

### Database (Supabase PostgreSQL)

- **Schema**: Tables for users, rooms, participants, and messages with foreign keys and indexes for performance.
- **Real-time**: Supabase's built-in subscriptions for live queries (e.g., new messages trigger UI updates).
- **Security**: RLS policies enforce ownership (e.g., users can only read their rooms); custom functions for OTP generation and token validation.
- **Setup Scripts**: Sequential SQL files in [`database/`](chill-together/database/) for tables, policies, triggers, and Supabase-specific configs.

Refer to [`API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md) for detailed schema and queries.

## 🚀 Getting Started

### Prerequisites

- **Java Development Kit (JDK)**: Version 17 or higher. Download from [Oracle](https://www.oracle.com/java/) or use OpenJDK.
- **Node.js and npm**: Version 18 or higher. Install from [nodejs.org](https://nodejs.org/).
- **Supabase Account**: Free tier available at [supabase.com](https://supabase.com/). Create a project to get URL and keys.
- **Git**: For cloning the repository.
- **Database Client**: pgAdmin or Supabase dashboard for schema management (optional).
- **Maven Wrapper**: Included in backend; no separate Maven install needed.

### Step-by-Step Installation

1. **Clone the Repository**
   ```bash
   git clone https://github.com/yourusername/chill-together.git
   cd chill-together
   ```

2. **Set Up the Database**
   - Log in to your Supabase dashboard and create a new project.
   - In the SQL Editor, execute the scripts in order:
     - [`01_tables.sql`](database/01_tables.sql): Creates core tables (users, rooms, etc.).
     - [`02_rls_policies.sql`](database/02_rls_policies.sql): Applies security policies.
     - [`03_functions_triggers.sql`](database/03_functions_triggers.sql): Adds triggers for auto-timestamps and notifications.
     - [`04_supabase_setup.sql`](database/04_supabase_setup.sql): Configures real-time and edge functions.
   - Note the project URL and anon/service keys from Settings > API.

3. **Backend Setup**
    ```bash
    cd backend
    # Copy and configure environment
    copy config\.env.example .env
    # Edit .env with Supabase details, JWT secret (generate a strong one), and port
    # Build and run
    mvnw clean spring-boot:run
    ```
   The backend will start on `http://localhost:8080`. Check logs for successful Supabase connection.

4. **Frontend Setup**
    ```bash
    cd ../frontend
    # Install dependencies
    npm install
    # Copy and configure environment
    copy config\.env.example .env
    # Edit .env with Supabase URL/key and backend URL (http://localhost:8080/api)
    # Start the dev server
    npm run dev
    ```
   Access the app at `http://localhost:3000`.

5. **Verify Setup**
   - Register a new user via the frontend.
   - Create a room and test video/chat.
   - Monitor backend logs for WebSocket connections.

For production, see the [`DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md).

## 📁 Project Structure

```
chill-together/
├── backend/                 # Spring Boot backend
│   ├── src/main/java/com/chilltogether/
│   │   ├── config/         # App configs (JWT, Security, WebSocket)
│   │   ├── controller/     # REST/WebSocket endpoints (Auth, Room, Chat)
│   │   ├── dto/            # Request/Response DTOs
│   │   ├── model/          # JPA entities (User, Room, Message)
│   │   ├── security/       # JWT filters and auth handlers
│   │   ├── service/        # Core services (Auth, Room management)
│   │   └── ChillTogetherApplication.java  # Main entry point
│   ├── src/main/resources/ # Properties and static resources
│   │   └── application.properties
│   ├── .env.example        # Environment template
│   └── pom.xml             # Maven dependencies
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # UI components (room/Chat, ui/Button)
│   │   ├── contexts/       # Theme and auth contexts
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Main pages (AuthPage, RoomPage)
│   │   ├── services/       # API and Supabase clients
│   │   └── utils/          # Helper functions
│   ├── public/             # Static assets (index.html, manifest)
│   ├── .env.example        # Frontend env template
│   ├── package.json        # Dependencies and scripts
│   ├── tailwind.config.js  # Tailwind setup
│   └── postcss.config.js   # PostCSS config
├── database/               # Supabase SQL scripts
│   ├── 01_tables.sql
│   ├── 02_rls_policies.sql
│   ├── 03_functions_triggers.sql
│   └── 04_supabase_setup.sql
├── backend/config/         # Backend configuration
│   └── .env.example
├── frontend/config/        # Frontend configuration
│   └── .env.example
├── docs/                   # Additional documentation
│   ├── API_DOCUMENTATION.md
│   ├── DEPLOYMENT_GUIDE.md
│   ├── SECURITY_AUDIT.md
│   └── ... (more guides)
├── tests/                  # System and integration tests
└── README.md               # This file
```

## 🔧 Configuration Details

### Environment Variables

#### Backend (.env in backend/)
```env
# Server
SERVER_PORT=8080

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_KEY=your_service_key_here

# Security
JWT_SECRET=your_very_secure_jwt_secret_key_here_min_256_bits
JWT_EXPIRATION=86400000  # 24 hours in ms

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com

# Rate Limiting
RATE_LIMIT_REQUESTS_PER_MINUTE=100
RATE_LIMIT_MAX_BURST=20

# Logging
LOGGING_LEVEL_COM_CHILLTOGETHER=DEBUG
```

#### Frontend (.env in frontend/)
```env
# Supabase
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_anon_key_here

# Backend API
REACT_APP_BACKEND_URL=http://localhost:8080/api

# Features
REACT_APP_ENABLE_SCREEN_SHARE=true
REACT_APP_DEFAULT_THEME=dark
```

Update `application.properties` for additional Spring configs like database pooling.

## 🧪 Testing Suite

The project includes unit, integration, and end-to-end tests.

### Backend Tests
```bash
cd backend
mvnw test
```
- JUnit 5 for unit tests on services and controllers.
- Spring Boot Test for integration with mocked Supabase.
- Coverage: Aim for >80% with JaCoCo reports via `mvnw jacoco:report`.

### Frontend Tests
```bash
cd frontend
npm test
```
- Jest and React Testing Library for components and hooks.
- Cypress for E2E tests (install via `npm install cypress --save-dev` and run `npx cypress open`).
- Test video joining, messaging, and auth flows.

### System Tests
Run [`system-test.html`](frontend/public/system-test.html) in a browser to simulate full flows.

Refer to [`TESTING_GUIDE.md`](docs/TESTING_GUIDE.md) for advanced setups like mocking WebRTC.

## 📊 Monitoring and Observability

- **Actuator Endpoints**:
  - `GET /api/actuator/health`: Overall app health, including Supabase and cache status.
  - `GET /api/actuator/metrics`: JVM, HTTP requests, and custom metrics (e.g., active rooms).
  - `GET /api/actuator/prometheus`: Export for Prometheus scraping.

- **Logging**: SLF4J with Logback; levels configurable via env. Logs to console and files in `backend/logs/`.

- **Error Tracking**: Global exception handlers return JSON errors; integrate with Sentry for production.

- **Performance**: WebRTC stats reporting; database query optimization via indexes.

## 🔒 Security Best Practices

- **Authentication**: Stateless JWT with HS512 signing; refresh tokens stored securely.
- **Authorization**: Role-based access (user/admin); RLS ensures data isolation.
- **Rate Limiting**: Bucket4j for API throttling; WebSocket limits on message frequency.
- **Input Validation**: Bean Validation (Hibernate) and custom sanitizers for XSS/SQL injection.
- **CORS and Headers**: Strict origins; security headers (HSTS, CSP) via config.
- **WebRTC Security**: DTLS/SRTP encryption; signaling via authenticated WebSockets.
- **Audit**: See [`SECURITY_AUDIT.md`](docs/SECURITY_AUDIT.md) for vulnerability scans and fixes.

Regular dependency updates via `mvnw dependency:tree` and `npm audit`.

## 🤝 Contributing Guidelines

We welcome contributions! To get started:

1. Fork the repository and clone your fork.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Install dependencies and run the app locally.
4. Make your changes, ensuring tests pass.
5. Commit with semantic messages: `git commit -m "feat: add video mute feature"`.
6. Push: `git push origin feature/your-feature`.
7. Open a Pull Request (PR) describing changes, linking issues.
8. Follow code style: 4-space indent, ESLint/Spotless.

See [`ISSUES_RESOLVED.md`](docs/ISSUES_RESOLVED.md) for common pitfalls.

## 📝 API Documentation

All endpoints under `/api`. Use Bearer JWT in `Authorization` header.

### Authentication
- **POST /api/auth/register**
  - Body: `{ "email": "user@example.com", "password": "securepass", "username": "user" }`
  - Response: `{ "message": "OTP sent", "userId": 1 }`

- **POST /api/auth/login**
  - Body: `{ "email": "...", "password": "..." }`
  - Response: `{ "accessToken": "...", "refreshToken": "...", "user": { ... } }`

- **POST /api/auth/verify-otp**
  - Body: `{ "email": "...", "otp": "123456" }`
  - Response: 200 OK on success.

- **POST /api/auth/refresh**
  - Header: `Authorization: Bearer <refresh_token>`
  - Response: New access token.

### Rooms
- **POST /api/rooms**
  - Body: [`CreateRoomRequest`](backend/src/main/java/com/chilltogether/dto/CreateRoomRequest.java) `{ "name": "My Room", "isPublic": true, "maxParticipants": 10 }`
  - Response: `{ "roomId": 1, "inviteLink": "/join/1" }`

- **GET /api/rooms**
  - Query: `?public=true&page=0&size=20`
  - Response: Array of rooms with basic info.

- **POST /api/rooms/{id}/join**
  - Body: [`JoinRoomRequest`](backend/src/main/java/com/chilltogether/dto/JoinRoomRequest.java) `{ "password": "optional" }`
  - Response: Room details and participant list.

### Chat
- **POST /api/rooms/{id}/messages**
  - Body: [`SendMessageRequest`](backend/src/main/java/com/chilltogether/dto/SendMessageRequest.java) `{ "content": "Hello!", "type": "text" }`
  - Response: Sent message object.

- **GET /api/rooms/{id}/messages**
  - Query: `?limit=50&before=2023-01-01T00:00:00Z`
  - Response: Paginated messages.

For full OpenAPI spec, run backend and visit `/api/v3/api-docs`.

## 🚀 Deployment

- **Backend**: Deploy to Heroku, AWS, or Docker. Use `mvnw spring-boot:build-image` for containerization.
- **Frontend**: Build with `npm run build` and serve via Nginx or Vercel.
- **Database**: Supabase handles hosting; scale via their dashboard.
- **CI/CD**: GitHub Actions workflows for tests and deploys.

Detailed guide in [`DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md).

## 📱 Screenshots

- **Home Page**: ![Home](screenshots/home.png) (Welcome screen with room creation)
- **Room Interface**: ![Room](screenshots/room.png) (Video grid, chat sidebar)
- **Auth Flow**: ![Auth](screenshots/auth.png) (Login/OTP verification)

(Add actual images to `screenshots/` folder.)

## 🛣️ Roadmap

- [ ] Mobile app (React Native)
- [ ] File sharing and screen recording
- [ ] AI-powered transcription
- [ ] Integration with calendars (Google/Outlook)
- [ ] Advanced analytics dashboard

See open issues on GitHub.

## 📄 License

This project is licensed under the MIT License. See the [`LICENSE`](LICENSE) file for details.

## 🙏 Acknowledgments

- Spring Boot and Spring team for the robust ecosystem.
- React community for innovative UI tools.
- Supabase for simplifying real-time databases.
- WebRTC standards by W3C for peer-to-peer media.
- Tailwind CSS for rapid prototyping.
- Contributors and open-source inspirations like Jitsi and SimpleWebRTC.

## 🔧 Troubleshooting Common Issues

### CORS Errors
1. Verify `CORS_ALLOWED_ORIGINS` includes your frontend URL (e.g., `http://localhost:5173` for Vite).
2. Restart backend after env changes.
3. Check browser console for exact error; adjust `application.properties` if needed:
   ```
   cors.allowed-origins=http://localhost:3000
   ```

### WebRTC Connection Failures
- Ensure STUN/TURN servers are configured (add to WebRTC service).
- Test on HTTPS in production; localhost works on HTTP.
- Firewall/NAT issues: Use Supabase Edge Functions as TURN relay.

### Supabase Connection Issues
- Confirm URL/keys in env files (no trailing slashes).
- Check Supabase logs for auth errors.
- RLS blocking: Temporarily disable policies for debugging.

### React Warnings
- Router v7 flags are future-proofing; ignore or update to latest React Router.
- Hydration mismatches: Ensure server/client rendering consistency in components.

### Environment Loading
- Backend: `.env` must be in `backend/`; use `@Value` or `EnvironmentPostProcessor`.
- Frontend: Restart dev server after `.env` edits.

If issues persist, check logs or consult [`ISSUES_RESOLVED.md`](docs/ISSUES_RESOLVED.md).

## 📞 Support and Community

- **Email**: support@chilltogether.com for technical queries.
- **Phone**: +91 9966169755 (Mon-Fri, 8am-5pm)
- **Location**: Chitkara University
- **Discord**: Join our server [discord.gg/chilltogether] for real-time help.
- **GitHub Issues**: Report bugs or request features.
- **Documentation**: Explore [`docs/`](docs/) for in-depth guides like [`OPTIMIZATION_REPORT.md`](docs/OPTIMIZATION_REPORT.md) and [`FINAL_PROJECT_REVIEW.md`](docs/FINAL_PROJECT_REVIEW.md).

---

Made with ❤️ for seamless, secure communication. Contributions welcome!
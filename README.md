# Dude Maker

<p align="center">
  <strong>Discover People Nearby. Build Meaningful Connections.</strong>
</p>

<p align="center">
  A location-based friendship networking platform designed to help people discover nearby individuals, connect, and build meaningful friendships.
</p>

<p align="center">
  <a href="https://dude-maker.vercel.app">Live Demo</a> •
  <a href="https://github.com/MahathiKanigiri006/Dude-Maker">GitHub Repository</a>
</p>

---

## About The Project

Dude Maker is a full-stack friendship networking platform that makes discovering and connecting with people nearby easier.

Users can create profiles, explore people within a selected distance, view approximate distance and travel-time information, and communicate through the application.

The platform combines a modern React frontend with a Java Spring Boot backend, PostgreSQL database, authentication, and real-time communication.

## Key Features

- **User Profiles:** Create and manage personal profiles.
- **Nearby People Discovery:** Discover people within configurable distances such as 5 km and 10 km.
- **Distance & Travel Time:** View approximate distance and estimated travel time.
- **Google Authentication:** Sign in using Google.
- **One-to-One Chat:** Communicate with other users.
- **Notifications:** Receive application updates.
- **Block & Unblock:** Manage unwanted interactions.
- **Profile Image Storage:** Store and retrieve profile images.
- **Responsive UI:** Modern and user-friendly interface.

## Screenshots

### Home Page

![Dude Maker Home Page](screenshots/home.png)

### Login Page

![Dude Maker Login Page](screenshots/login.png)

### People Discovery

![Dude Maker Discovery](screenshots/discovery.png)

### Messaging

![Dude Maker Messaging](screenshots/message.png)

### Notifications

![Dude Maker Notifications](screenshots/notification.png)

## Technology Stack

### Frontend
- React.js 19
- Vite
- JavaScript
- HTML5
- CSS3
- React Router
- STOMP.js

### Backend
- Java 21
- Spring Boot 4.1.1
- Spring Security
- Spring Data JPA
- Hibernate
- JWT Authentication
- WebSocket
- Maven

### Database & Cloud Services
- PostgreSQL
- Supabase
- Supabase Storage
- Google OAuth

### Deployment & Tools
- Vercel – Frontend Hosting
- Render – Backend Hosting
- GitHub – Version Control
- Docker – Backend Containerization

## System Architecture

```text
                     USER
                       |
                       |
                React Frontend
                   (Vercel)
                       |
                REST API / HTTPS
                       |
                Spring Boot API
                   (Render)
                       |
              -------------------
              |                 |
          PostgreSQL       Supabase Storage
          (Supabase)        (Profile Images)
              |
         Application Data

              Google OAuth
             Authentication

               WebSocket
          Real-Time Messaging
```

## Live Deployment

| Component | Platform | Link |
|---|---|---|
| Frontend | Vercel | [Live Application](https://dude-maker.vercel.app) |
| Backend | Render | [Backend Service](https://dudemaker-backend.onrender.com) |
| Database | Supabase | PostgreSQL |

## Run Locally

### Prerequisites

- Java 21
- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/MahathiKanigiri006/Dude-Maker.git
cd Dude-Maker
```

### 2. Start the Backend

```bash
cd dudemaker-backend
./mvnw spring-boot:run
```

Backend runs at:

```text
http://localhost:8080
```

### 3. Start the Frontend

Open another terminal:

```bash
cd ~/Documents/DUDEMAKER
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

Configure the required local database credentials and Google OAuth settings in your development environment before running the application.

## Project Structure

```text
Dude-Maker/
│
├── dudemaker-backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── Dockerfile
│   └── pom.xml
│
├── src/
│   ├── components/
│   ├── pages/
│   └── api/
│
├── public/
├── screenshots/
│   ├── home.png
│   ├── login.png
│   ├── discovery.png
│   ├── message.png
│   └── notification.png
│
├── package.json
├── vite.config.js
└── README.md
```

## My Role & Contributions

**Team Lead | Team of 5**

- Led and coordinated a five-member development team.
- Contributed to UI/UX design and frontend development.
- Worked on database design and integration.
- Contributed to backend development and integration.
- Supported CI/CD pipeline integration.
- Participated in deploying the complete full-stack application.

## Future Enhancements

- Advanced user discovery and filtering.
- Enhanced privacy and profile customization.
- Improved notification management.
- Additional real-time communication features.
- Enhanced application testing and performance monitoring.

## Author

## 👥 Team & Contributions

### Team Lead

**Mahathi Kanigiri** — Team Lead

- Led and coordinated the team throughout the project.
- Contributed to UI/UX design .
- Worked on database design and integration.
- Contributed to backend development and frontend-backend integration.
- Assisted with CI/CD and deployment.

### Team Members

- **Keerthi** — Backend Development .
- **Sreeja** — Frontend Development .
- **Ragini** — Frontend Development .


- GitHub: [MahathiKanigiri006](https://github.com/MahathiKanigiri006)
- Project Repository: [Dude Maker](https://github.com/MahathiKanigiri006/Dude-Maker)
- Live Application: [Dude Maker](https://dude-maker.vercel.app)

---

<p align="center">
  <strong>Made with passion to bring people closer!</strong>
</p>

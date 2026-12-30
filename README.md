 ServiceConnect – Local Service Finder

A full-stack web application that connects customers with nearby service professionals, making it easier to discover, book, and manage home services.

 🚀 Project Overview

ServiceConnect is a local service booking platform where customers can find professionals based on their service category and location. Service providers can register, manage bookings, and update service status.

The platform includes separate experiences for customers, service providers, and administrators.

 ✨ Features

 Customer
- User registration and login.
- Browse available service categories.
- Find nearby service providers.
- View provider details and hourly rates.
- Book services by selecting date and time.
- Track booking status.
- Pay after service completion through a simulated payment flow.
- View booking history and rate completed services.

 Service Provider
- Register and log in as a service provider.
- Select service category and service location.
- Set service radius and hourly rate.
- Manage booking requests.
- Start and complete services.
- View service and booking details.

 Admin
- Secure admin login.
- Review and approve or reject service provider registrations.
- Manage bookings and service providers.

 🛠️ Tech Stack

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Other Technologies**
- JWT Authentication
- Socket.IO
- Google Maps API
- Git and GitHub

⚙️ Getting Started

 Prerequisites
- Node.js and npm
- MongoDB database
- Google Maps API key (for map functionality)

 Installation

1. Clone the repository:

```bash
git clone https://github.com/ashishdevkar07/local-service-finder.git
cd local-service-finder
```

2. Install frontend and backend dependencies from their respective project directories:

```bash
npm install
```

3. Configure the required environment variables in `.env` files.

4. Start the backend and frontend development servers.

```bash
npm run dev
```

*Run the commands from the appropriate frontend and backend directories, according to their package.json scripts.*

 🔐 Environment Variables

Configure the required environment variables for the backend and frontend, including:
- MongoDB connection string
- JWT secret
- Admin credentials
- Google Maps API key
- Frontend API URL

Never commit real credentials or API secrets to GitHub.

 🌐 Live Demo

- **Frontend:** https://local-service-finder-two.vercel.app
- **Backend:** https://local-service-finder-itrx.onrender.com

 🎯 Project Goal

This project was developed to gain practical experience in full-stack development, REST API integration, authentication, database management, geolocation, and real-world booking workflows.

 👨‍💻 Author

**Ashish Devkar**

- GitHub: [@ashishdevkar07](https://github.com/ashishdevkar07)

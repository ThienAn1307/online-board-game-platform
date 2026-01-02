# CSC13008 - Web Application Development - Final Project

## Project Description

This repository contains the source code for the final project of the **Web Application Development** course (CSC13008). The project is a full-stack web application designed to demonstrate proficiency in modern web development technologies.

The application is structured as a monorepo with distinct `client` and `server` directories, facilitating a clean separation of concerns between the frontend user interface and the backend API logic.

## Tech Stack

The project utilizes the **PERN** stack (PostgreSQL, Express, React, Node.js) along with modern tooling for efficiency and developer experience.

### Client (Frontend)

- **Framework**: [React](https://react.dev/) (via [Vite](https://vitejs.dev/))
- **Styling**: [TailwindCSS](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/)
- **Routing**: [React Router](https://reactrouter.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State/Form Management**: React Hook Form

### Server (Backend)

- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **Query Builder**: [Knex.js](https://knexjs.org/)
- **Development Tooling**: Nodemon

## Project Structure

```bash
wad-final-project/
├── client/          # Frontend application code
│   ├── src/
│   ├── public/
│   └── package.json
└── server/          # Backend application code
    ├── src/
    └── package.json
```

## Setup & Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v20 or higher recommended)
- [PostgreSQL](https://www.postgresql.org/) installed and running locally, or use [Supabase](https://supabase.com/).

### 1. Backend Setup

Navigate to the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

**Environment Variables**:
Create a `.env.local` file in the `server` directory with your database configuration:

```env
# Example .env.local
SUPABASE_DB_URL=your_supabase_connection_string_here
PORT=3000
```

Start the development server:

```bash
npm run dev
```

The server should be running on `http://localhost:3000`.

### 2. Frontend Setup

Open a new terminal and navigate to the client directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The application will be accessible at `http://localhost:5173` (or the port shown in your terminal).

## Contributors

- **Student Name**: [Your Name]
- **Student ID**: [Your ID]

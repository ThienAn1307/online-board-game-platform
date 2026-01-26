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

1.  **Navigate to the server directory:**

    ```bash
    cd server
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Environment Variables:**
    Create a `.env` file in the `server/` directory. You can copy the provided example file:

    ```bash
    cp .env.example .env
    ```

    Then update the values (especially database credentials) to match your local setup.

4.  **Database Migration & Seeding:**
    Ensure your PostgreSQL database is running, then populate it:

    ```bash
    npm run migrate  # Run migrations
    npm run seed     # (Optional) Seed with sample data
    ```

5.  **Generate SSL Certificates (Required for HTTPS/HTTP2):**
    The server supports HTTPS by default. Run this helper script to generate local self-signed certificates:

    ```bash
    npm run cert:generate
    ```

    _Note: You may need to trust the generated certificate in your OS or browser, or proceed past the security warning._

6.  **Start the Server:**

    **Windows:**

    ```bash
    npm run dev       # Starts server in 'both' mode (HTTP + HTTPS)
    # OR
    npm run dev:http  # HTTP only
    npm run dev:https # HTTPS only
    ```

    **Linux / macOS:**
    The `dev:http` and `dev:https` scripts in `package.json` utilize Windows syntax (`set`). On Unix systems, pass the variable before the command or edit your `.env` file.

    ```bash
    npm run dev       # Starts server (reads SERVER_MODE from .env)
    # OR
    SERVER_MODE=http npm run dev
    SERVER_MODE=https npm run dev
    ```

### 2. Client Setup

1.  **Navigate to the client directory:**

    ```bash
    cd ../client
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Start the Frontend:**

    ```bash
    npm run dev
    ```

    The application will typically be available at:
    - **HTTPS:** `https://localhost:5173` (if certificates were generated)
    - **HTTP:** `http://localhost:5173` (fallback if no certificates found)

    _Note: Since the development certificates are self-signed, your browser will show a security warning. You must accept/proceed to access the site._

## Contributors

- 23120018 - Nguyen Ngoc Thien An
- 23120024 - Nguyen Thanh Binh
- 23120046 - Ho Thuy Huong

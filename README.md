# team158-app_fit3048

## Description

This repository contains Team 158's FIT3048 project.

The application uses the MERN stack with TypeScript and Bootstrap:

- MongoDB
- Express
- React
- Node.js
- TypeScript
- Bootstrap

The project is split into two main folders:

```text
team158-app_fit3048/
├── client/     # React frontend
├── server/     # Express/Node backend
├── package.json
├── package-lock.json
└── README.md
```

The root `package.json` is used to start both the client and server together during development.

## Installation

### Requirements

Make sure you have the following installed before setting up the project:

- Git
- Node.js
- npm

You can check that Node.js and npm are installed by running:

```bash
node -v
npm -v
```

### 1. Clone the repository

Clone the repository from GitLab:

```bash
git clone https://git.infotech.monash.edu/UGIE/ugie-2026/team158/team158-app_fit3048.git
```

Then enter the project folder:

```bash
cd team158-app_fit3048
```

If you have already cloned the repository, make sure you pull the latest changes before continuing:

```bash
git pull
```

### 2. Install root dependencies

From the project root, run:

```bash
npm install
```

This installs the root development dependencies, including `concurrently`, which allows the client and server to be started together.

### 3. Install client dependencies

```bash
cd client
npm install
```

### 4. Install server dependencies

From the `client` folder:

```bash
cd ../server
npm install
```

Then return to the project root:

```bash
cd ..
```

### 5. Set up environment variables

Environment files such as `.env` are not committed to Git because they may contain private credentials.

Create the required `.env` file in the `server` folder:

```text
server/
└── .env
```

Use the environment variable names provided by the team.

For example:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
```

Do not commit your `.env` file.

If you are missing any required environment variable values, ask the team before running the backend.

## Starting the Application

### Run the full application

From the project root, run:

```bash
npm run dev
```

This starts both parts of the application at the same time:

```text
client → npm run dev
server → node server/server.js
```

You do not need to open separate terminals for the client and server.

To stop both processes, press:

```text
Ctrl + C
```

### Run the client only

```bash
cd client
npm run dev
```

### Run the server only

From the project root:

```bash
node server/server.js
```

## Contributing

Before starting work, pull the latest changes:

```bash
git pull
```

It is recommended to work on a separate branch rather than directly on the main branch.

Create and switch to a new branch:

```bash
git checkout -b your-branch-name
```

Check which files you have changed:

```bash
git status
```

Stage your changes:

```bash
git add .
```

Commit your changes:

```bash
git commit -m "Describe your changes"
```

Push your branch to GitLab:

```bash
git push -u origin your-branch-name
```

Then create a Merge Request in GitLab so the changes can be reviewed before being merged.

### Important Git notes

Do not commit generated dependencies or private environment files.

The following should remain ignored by Git:

```text
node_modules/
.env
dist/
build/
```

The following should be committed when they change:

```text
package.json
package-lock.json
client/package.json
client/package-lock.json
server/package.json
server/package-lock.json
```

`node_modules` folders are recreated by running `npm install`, so they should never be committed to the repository.

## Support

If you have problems setting up or running the project:

1. Make sure you have pulled the latest branch.
2. Run `npm install` in the root, `client`, and `server` folders.
3. Check that your required `.env` file exists.
4. Check `git status` for unexpected changes.
5. Ask the team if you are missing environment variable values or project-specific configuration.

## Roadmap

The project will be developed iteratively throughout FIT3048.

Planned functionality includes AI-assisted features such as meeting transcription, summarisation, email generation, and chatbot capabilities.

## Authors and acknowledgment

Developed by Team 158 for FIT3048.

## Project status

Active development.

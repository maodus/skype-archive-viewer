# Skype Archive Viewer

A client-side web application for browsing Skype message archives (`main.db`) directly in the browser.
The app loads and queries a local SQLite database using WebAssembly, allowing users to explore conversations securely without uploading data to a server.

---

## Features

- Load and query a local Skype `main.db` file entirely in-browser
- Search conversations by title and participants
- Filter and render chat messages with timestamps
- Discord-style chat layout with responsive design

---

## Installation

### Prerequisites

- Node.js >= 18
- npm >= 9

Verify your versions with:

`node --version ` and `npm --version`

---

### Clone the Repository

git clone https://github.com/maodus/skype-archive-viewer.git
cd skype-archive-viewer

---

### Install Dependencies

`npm install`

This installs all required dependencies, including `sql.js` for in-browser SQLite support.

---

### Start the Development Server

`npm run dev`

Vite will start a local development server.
Open the URL shown in the terminal (typically):

http://localhost:5173

---

## Usage

1. Launch the app in your browser.
2. Upload a Skype `main.db` file when prompted.
3. Select a conversation from the sidebar.
4. Browse messages, participants, and timestamps.
5. Use the search box to filter conversations by title or participant name.

Note: All database queries are executed locally in the browser.
No files or data are uploaded to any server.


## Build for Production

`npm run build`

To preview the production build locally:

`npm run preview`

---

## Acknowledgements

- sql.js - SQLite compiled to WebAssembly
- React and Vite for development tooling

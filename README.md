# SpendWise

SpendWise is a personal finance tracker for recording income and expenses. It provides a dashboard with balance and transaction summaries, monthly and category breakdowns, transaction management, analytics, currency preferences, and CSV export.

## Features

- Record income and expenses with a title, amount, category, date, and optional note.
- View total balance, income, expenses, recent transactions, and charts on the dashboard.
- Search transactions by title or note; filter by type, category, month, or exact date.
- Edit and delete individual transactions, or clear the ledger after confirmation.
- Review monthly income versus expenses and category spending analytics.
- Set the display currency to USD, INR, EUR, or GBP.
- Export the transaction ledger as a CSV file.
- Persist transactions and currency settings in a JSON file on the server.

## Technologies

- React 19 and TypeScript
- Vite 8 with the React plugin
- Express 4 and Node.js for the API server
- Tailwind CSS 4 with the Vite plugin
- Lucide React icons
- Local JSON file storage (data/spendwise-db.json)

The project also declares @google/genai, motion, and dotenv as dependencies. This README does not describe Gemini or AI functionality because the current application flow does not use it.

## Run locally

You need Node.js and npm installed.

1. Clone the repository and enter the project directory:

   ~~~bash
   git clone https://github.com/kdivyagovind-spec/SpendWise.git
   cd SpendWise
   ~~~

2. Install dependencies:

   ~~~bash
   npm install
   ~~~

3. Start the application:

   ~~~bash
   npm run dev
   ~~~

4. Open [http://localhost:3000](http://localhost:3000).

The development command runs the Express server with Vite middleware. On first start, the server creates the data/ directory and an empty spendwise-db.json file. Set PORT to use a different server port.

## Available scripts

- npm run dev — start the application in development mode.
- npm run build — build the frontend into dist/.
- npm run lint — run the TypeScript compiler without emitting files.
- npm run preview — preview the Vite build.
- npm start — start the server script with Node.js.

## Data and privacy

Transaction data is stored in a local JSON file on the machine running the server. The application does not include user accounts or a shared hosted database.

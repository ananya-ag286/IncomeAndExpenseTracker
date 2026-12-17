# Income & Expense Tracker

A simple and responsive personal finance dashboard to manage income, track expenses, and monitor your financial balance.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Responsive](https://img.shields.io/badge/Design-Responsive-2E8B57?style=flat-square)
![GitHub Pages](https://img.shields.io/badge/Deployment-GitHub%20Pages-222222?style=flat-square&logo=githubpages&logoColor=white)

**Live Demo:** [https://ananya-ag286.github.io/IncomeAndExpenseTracker/](https://ananya-ag286.github.io/IncomeAndExpenseTracker/)

## Overview

Income & Expense Tracker is a browser-based personal finance management application developed using HTML5, CSS3, and Vanilla JavaScript.

It helps users record daily income and expenses, monitor their available balance, analyze spending patterns, and manage transaction history through an interactive dashboard.

The application uses browser LocalStorage to maintain transaction records and theme preferences across page reloads without requiring a backend or database.

## Problem Statement

Managing everyday finances can be challenging, especially for students who need to track pocket money, small purchases, educational expenses, and additional income.

Traditional spreadsheets can be inconvenient for quick updates, while complex finance applications often include unnecessary features.

This project provides a lightweight and accessible solution for managing personal finances through a simple, responsive dashboard.

## Features

### Transaction Management
- Add income and expense transactions.
- Edit existing transactions.
- Delete individual transactions.
- Assign categories based on transaction type.
- Record transaction descriptions, amounts, and dates.

### Financial Dashboard
- Total Income calculation.
- Total Expenses calculation.
- Available Balance calculation.
- Real-time updates whenever transactions change.

### Transaction Analysis
- Filter transactions by type.
- Filter transactions by category.
- Search transactions by description.
- View category-wise expense summaries with visual progress bars.

### Additional Features
- Live INR to USD currency conversion using the Frankfurter API.
- Persistent data storage using LocalStorage.
- Dark and light theme with saved preference.
- Export transaction records as CSV (INR formatted).
- Inline form validation.
- Responsive interface for desktop, tablet, and mobile.
- Friendly empty states when no transactions are available.

## Live Currency Conversion (Frankfurter API)

The dashboard includes a **Live Currency Conversion** card that converts the current **Available Balance** from **INR (₹)** to **USD ($)** using live exchange rates.

- **API Endpoint:** `https://api.frankfurter.dev/v2/rate/INR/USD`
- **No API Key Required:** Frankfurter is a free, open-source exchange-rate API that requires no registration or API key.
- **How It Works (`fetch` + `async/await`):**
  - When the application loads (or when **Refresh Rate** is clicked), `fetchExchangeRate()` uses `fetch()` with `async/await` to request the latest `INR` to `USD` rate.
  - Whenever transactions are added, edited, or deleted, the converted USD balance is recalculated immediately using the latest fetched rate in memory without making redundant API calls.
  - Amounts are formatted using `Intl.NumberFormat` (`en-IN` for `INR` and `en-US` for `USD`).
- **Error Handling:**
  - The request is wrapped in `try...catch` and checks `response.ok` along with `response.json()` payload validation before applying the rate.
  - If the network or API fails, the card shows a friendly status message instead of broken values, and the rest of the tracker continues working normally.
- **Attribution & Disclaimer:** Exchange rates are sourced from [Frankfurter](https://frankfurter.dev/). Displayed conversions are indicative only and may differ from actual bank or payment-provider rates.

## Screenshots

### Dashboard
![Dashboard](Screenshots/Dashboard.png)

### Transaction Management
![Transaction Management](Screenshots/Transaction.png)

### Dark Mode
![Dark Mode](Screenshots/DarkMode.png)

### Responsive View
![Responsive View](Screenshots/MobileView.png)

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Semantic structure and accessible forms |
| CSS3 | Styling, layouts, Flexbox, Grid and responsive design |
| JavaScript (ES6+) | Application logic, Fetch API (`async/await`), DOM manipulation and event handling |
| Frankfurter API | Live INR to USD exchange rate lookup (`https://api.frankfurter.dev/v2/rate/INR/USD`) |
| LocalStorage | Persistent browser-side data storage |
| Git & GitHub | Version control and project hosting |
| GitHub Pages | Application deployment |

## Project Structure

```text
IncomeAndExpenseTracker/
│
├── index.html
├── style.css
├── script.js
├── README.md
│
└── Screenshots/
    ├── Dashboard.png
    ├── Transaction.png
    ├── DarkMode.png
    └── MobileView.png
```

## Getting Started

### Prerequisites

- A modern web browser.
- Git (optional, for cloning the repository).
- VS Code (recommended).

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/ananya-ag286/IncomeAndExpenseTracker.git
   ```

2. Navigate to the project directory:

   ```bash
   cd IncomeAndExpenseTracker
   ```

3. Open `index.html` directly in your browser.

   Alternatively, use VS Code Live Server to run the application locally.

No additional dependencies or package installations are required.

## Usage

1. Open the application in your browser.
2. Select the transaction type: Income or Expense.
3. Enter the description, amount, category, and date.
4. Click the Add Transaction button.
5. View the updated financial summary and transaction history.
6. Edit or delete transactions whenever required.
7. Use filters and search to find specific records.
8. Export your transaction history using the CSV export option.
9. View the live USD equivalent of your INR balance in the Currency Conversion card and click **Refresh Rate** anytime to fetch the latest rate.
10. Switch between light and dark themes using the theme toggle.

## Data Storage

The application uses the browser's `localStorage` API to store:

- Transaction records.
- Theme preferences.

Data remains available after refreshing the page in the same browser and storage context.

**Note:** Clearing browser data or LocalStorage will remove the saved transaction records. Data is not synchronized across devices or browsers.

## Deployment

**Live Site:** [https://ananya-ag286.github.io/IncomeAndExpenseTracker/](https://ananya-ag286.github.io/IncomeAndExpenseTracker/)

The application is deployed for free using GitHub Pages.

1. Push the project files to a GitHub repository.
2. Open the repository's **Settings**.
3. Navigate to **Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Choose the `main` branch and `/ (root)` directory.
6. Click **Save**.
7. Once deployment is complete, access the application using the published GitHub Pages URL.

## Future Improvements

- Monthly income and expense reports.
- Date-range filtering.
- Budget limits and spending alerts.
- Data import and backup functionality.
- Support for selecting additional target currencies in the conversion card.


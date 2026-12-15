# Income & Expense Tracker

## Project Overview

The **Income & Expense Tracker** is a responsive personal finance web application built using HTML5, CSS3, and Vanilla JavaScript (ES6+). It allows users to record daily income and expense transactions, view real-time financial summaries, analyze spending by category, filter and search transaction records, and export their data as a CSV file. All data is stored locally in the browser using `localStorage`, so entries persist across page reloads without requiring a backend server.

## Problem Statement

Students and individuals often struggle to keep track of small daily expenses, pocket money, freelance earnings, and recurring bills. Spreadsheets can feel tedious on mobile devices, while full-featured accounting tools are unnecessarily complex for everyday personal budgeting. This project solves that problem by providing a clean, lightweight, and easy-to-use finance dashboard that works on both desktop and mobile browsers.

## Features

- **Add Transactions:** Record transactions with description, amount, type (`Income` or `Expense`), dynamic category options, and date.
- **Dynamic Categories:**
  - *Income:* Salary, Freelance, Scholarship, Pocket Money, Other
  - *Expense:* Food, Travel, Shopping, Education, Entertainment, Bills, Other
- **Real-Time Summary Cards:** Automatically calculates and displays Total Income, Total Expenses, and Available Balance.
- **Edit & Delete Transactions:** Populate the form to update an existing transaction in place or remove entries immediately.
- **Form Validation:** Inline validation messages prevent empty fields or invalid/non-positive amounts without using browser `alert()` popups.
- **LocalStorage Persistence:** Saves transactions and theme preference in `localStorage` so data stays intact after refreshing.
- **Filtering & Search:** Filter by transaction type (`All`, `Income`, `Expenses`), filter by category, and search by description.
- **Category-wise Expense Summary:** Visual progress bars showing total spending and percentage share per expense category.
- **Dark / Light Mode Toggle:** Switch between light and dark themes with preference persistence.
- **CSV Export:** Download recorded transactions as a `.csv` file.
- **Empty State & Responsive Layout:** Friendly empty-state prompt when no transactions match, with a layout tailored for desktop, tablet, and mobile screens.

## Technologies Used

- **HTML5** — Semantic page structure and accessible form controls
- **CSS3** — CSS custom properties, Flexbox, Grid, and responsive media queries
- **Vanilla JavaScript (ES6+)** — DOM manipulation, event listeners, array methods (`map`, `filter`, `reduce`, `forEach`), `localStorage`, and CSV Blob generation

## Project Folder Structure

```text
IncomeAndExpenseTracker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Instructions to Run Locally

1. Clone or download this project folder to your computer.
2. Open the `IncomeAndExpenseTracker` directory.
3. Double-click `index.html` to open it directly in any modern web browser, **or** run a local development server (for example, VS Code Live Server or Python):
   ```bash
   python -m http.server 8000
   ```
4. Visit `http://localhost:8000` in your browser if using a local server.

## Screenshots

> Replace the placeholder paths below with actual screenshots after capturing them.

- **Light Mode Dashboard (Desktop):**  
  `![Light Mode Dashboard](screenshots/dashboard-light.png)`

- **Dark Mode Dashboard (Desktop):**  
  `![Dark Mode Dashboard](screenshots/dashboard-dark.png)`

- **Mobile Responsive View:**  
  `![Mobile View](screenshots/mobile-view.png)`

## GitHub Pages Deployment Instructions

1. Create a new repository on GitHub (for example, `income-expense-tracker`).
2. Initialize Git in the project folder and push all files to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Income and Expense Tracker"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
3. Open your repository on GitHub and go to **Settings > Pages**.
4. Under **Source**, choose **Deploy from a branch**, select the `main` branch and `/ (root)` folder, then click **Save**.
5. Wait a minute for GitHub Pages to build, then open the published URL shown at the top of the Pages settings page.

## AI Assistance Disclosure

AI assistance was used during this project for UI/UX design ideas, debugging support, and development guidance. All HTML, CSS, and JavaScript code in this repository was reviewed, tested, and understood by the student to ensure clarity, accuracy, and compliance with project requirements.

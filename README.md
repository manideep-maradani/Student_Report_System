# Student Report System (React + Vite)

B.Tech project for **Frontend Development and Frameworks**. A web application to manage and view student marks, attendance, faculty remarks and academic reports.

**Tech:** React 18, Vite, React Router. Data and accounts are stored in the browser's `localStorage` (frontend demo only: no backend, database or real authentication).

## Modules

| Module | Who | What they can do |
| --- | --- | --- |
| **Admin** | Faculty | View all students, search/filter and edit student details, enter and save marks, manage attendance, add remarks, view any student's report |
| **User** | Student / Parent | View their linked student's dashboard, marks, attendance, remarks and report (read-only), print the report |

Shared: Login, Signup, Forgot Password, Logout, grading format selector (letter grades / 10-point scale), light / dark theme switch, navigation panel.

## New features

- **Light and dark themes** for every page (toggle in the header and on the login pages). The choice is remembered; the first visit follows the device setting. Reports always print in light colours.
- **Navigation panel**: icons, grouped sections, active highlight, alert badges, collapse to icons on desktop, slide-in menu (hamburger) on mobile.
- **Deadlines** (`/deadlines`): Admin publishes a deadline (title, subject, due date, priority, all students or one student, details) and can remove it. Students and parents see it on their Deadlines page, dashboard, bell icon and an alert banner when it is due within 3 days or overdue.
- **Fees with Razorpay** (`/fees`): Students/parents see total, paid, pending, due date and payment history, and pay the full or a partial amount through Razorpay Checkout. Admin sees every student's fee status, edits fee amount and due date, and views all payments.

### Razorpay setup

1. Create a Razorpay account and copy your **Test Key Id** (starts with `rzp_test_`) from Dashboard > Account & Settings > API Keys.
2. Put it in the `.env` file: `VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx`
3. Restart `npm run dev`. Use Razorpay's test cards/UPI to pay.

If the key is empty the Fees page runs in **demo mode** (payment is simulated, no money moves). Only the public key id belongs in the frontend. Never put the Key Secret here. For real production payments, create orders and verify the payment signature on a backend, then send the `order_id` to Checkout.

## Pages (routes)

`/login`, `/signup`, `/forgot-password`, `/dashboard`, `/students`, `/marks`, `/attendance`, `/remarks`, `/reports`, `/deadlines`, `/fees`

## Login and Signup (localStorage)

- Signup creates an account in `localStorage` (`srs_users`). Email must be unique, password at least 6 characters.
- A **User** account is linked to one student ID. An **Admin** account needs the demo access code `ADMIN123`.
- Login checks email, password and role, then stores the session in `localStorage` (`srs_session`). Protected pages redirect to `/login` when not logged in.

Demo accounts (created automatically):

| Role | Email | Password |
| --- | --- | --- |
| Admin | faculty@demo.edu | faculty123 |
| User (Student) | mani@demo.edu | student123 |
| User (Parent) | parent@demo.edu | parent123 |

## Project structure

```
src/
  components/  Layout (navigation panel + header + alerts), ui (Badge, LevelBar, LineChart, StatCard, StudentPicker, Icon, ThemeToggle)
  context/     AuthContext, DataContext (students, marks, attendance, remarks, deadlines, fees), ThemeContext
  pages/       Login, Signup, ForgotPassword, Dashboard, Students, Marks, Attendance, Remarks, Reports, Deadlines, Fees
  utils/       calc.js, dates.js, razorpay.js
  data/seed.js sample data (fictional), subjects, terms, grading formats
  utils/calc.js  totals, averages, attendance %, status
```

## Run locally

```
npm install
npm run dev
```

## Build

```
npm run build
npm run preview
```

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. On vercel.com choose **Add New > Project**, import the repository.
3. Vercel detects Vite automatically (Build command `npm run build`, Output directory `dist`). Click **Deploy**.
4. `vercel.json` makes page refreshes on routes like `/marks` work.

## Future scope

Database integration, real authentication, PDF report generation, advanced analytics, email/SMS notifications, backend order creation and payment verification, multiple grading systems.

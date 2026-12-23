# 🩸 LifeDrop — Connecting Donors, Saving Lives

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5.2-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-Ready-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Deployment-Vercel-black?style=for-the-badge&logo=vercel" alt="Vercel" />
</p>

<p align="center">
  <strong>A drop of blood can save a life. A connection can make it happen.</strong>
</p>

<p align="center">
  LifeDrop is a modern blood donation management platform that connects donors with people in need, simplifies donation management, and makes life-saving connections easier.
</p>

<p align="center">
  <a href="YOUR_LIVE_FRONTEND_URL">🌐 Live Application</a> •
  <a href="https://github.com/sahedali0237/LifeDrop-server">Backend Repository</a> •
  <a href="https://github.com/sahedali0237/LifeDrop-client">Frontend Repository</a>
</p>

---

## 📖 About LifeDrop

Finding a blood donor at the right time can be challenging. LifeDrop aims to make that process easier through a centralized digital platform where donors and recipients can connect.

With dedicated dashboards, blood donation request management, secure authentication, financial contributions, and an integrated AI assistant, LifeDrop brings essential donation-related activities together in one place.

### 🎯 Our Mission

To build a connected community where finding blood becomes easier, donating becomes more accessible, and technology helps save lives.

---

## ✨ Features & Capabilities

### 🩸 Blood Donation Management

- Create and publish blood donation requests.
- Explore available blood donation requests.
- Find donation opportunities by blood group and location.
- Respond to pending donation requests.
- Track donation progress and request statuses.
- Manage personal donation requests.
- Update and delete eligible requests.

### 👥 Role-Based Dashboard

LifeDrop provides dedicated experiences for three user roles.

| Role         | Responsibilities                                                                        |
| ------------ | --------------------------------------------------------------------------------------- |
| 🧑 Donor     | Create requests, respond to donation requests, and manage personal donation activities. |
| 🤝 Volunteer | Assist with donation request management and platform operations.                        |
| 🛡️ Admin     | Manage users, donation requests, and platform-wide activities.                          |

### 🔐 Authentication & User Management

- Authentication powered by Better Auth.
- JWT-based API authentication.
- Protected dashboard routes.
- Role-based access control.
- Profile management and completion tracking.
- Blood group and location information.
- Secure communication with the backend API.

### 🤖 LifeDrop AI Assistant

- Integrated AI-powered conversational chatbot.
- Interactive chat experience.
- Markdown-formatted AI responses.
- Support for structured Markdown content.
- Helpful blood donation and general health-related guidance.

### 💳 Financial Donation System

- Optional one-time financial contributions.
- Stripe Checkout integration.
- Secure backend payment processing.
- Payment status tracking.
- Personal donation history.
- Admin donation management.
- Payment confirmation through backend verification and Stripe webhooks.

> **Important:** Blood donation requests are completely free. Financial contributions are optional and separate from blood donation activities.

### 🎨 Modern User Experience

- Fully responsive interface.
- Light and dark theme support.
- Modern dashboard layouts.
- Interactive navigation and components.
- Toast notifications.
- Form validation and error handling.
- Loading and empty states.
- Consistent user experience across the application.

---

## 🖥️ Application Showcase

Add actual screenshots of your deployed application to showcase its interface.

| Application         | Screenshot                               |
| ------------------- | ---------------------------------------- |
| Homepage            | `docs/screenshots/homepage.png`          |
| Dashboard           | `docs/screenshots/dashboard.png`         |
| Donation Requests   | `docs/screenshots/donation-requests.png` |
| AI Assistant        | `docs/screenshots/ai-assistant.png`      |
| Financial Donations | `docs/screenshots/donations.png`         |

Once these screenshots exist in your repository, you can display them using:

```md
![LifeDrop Homepage](docs/screenshots/homepage.png)
```

---

## 🛠️ Technology Stack

LifeDrop frontend is built using a modern React ecosystem focused on performance, maintainability, and developer experience.

| Category              | Technologies         |
| --------------------- | -------------------- |
| Framework             | Next.js 16           |
| UI Library            | React                |
| Language              | TypeScript           |
| Styling               | Tailwind CSS         |
| Authentication        | Better Auth          |
| API Communication     | Axios                |
| Payment Integration   | Stripe Checkout      |
| AI Response Rendering | React Markdown       |
| Markdown Extensions   | Remark GFM           |
| Notifications         | Sonner               |
| Icons                 | React Icons / Lucide |
| Deployment            | Vercel               |

---

## 🏗️ System Architecture

LifeDrop follows a separate frontend and backend architecture.

```mermaid
flowchart TD
    A["User / Browser"] --> B["Next.js Frontend"]
    B --> C["Authentication"]
    B --> D["API Client / Proxy"]
    D --> E["Express + TypeScript Backend"]
    E --> F[("MongoDB Atlas")]
    E --> G["Better Auth / JWT"]
    E --> H["Stripe Checkout"]
    E --> I["AI Service"]
    H --> J["Stripe Webhooks"]
    J --> E
```

### Architecture Overview

| Layer          | Technology           | Responsibility                            |
| -------------- | -------------------- | ----------------------------------------- |
| Frontend       | Next.js              | User interface and application experience |
| Backend        | Express + TypeScript | API endpoints and business logic          |
| Database       | MongoDB Atlas        | Application data storage                  |
| Authentication | Better Auth          | User authentication and JWT               |
| Payments       | Stripe               | Financial donation processing             |
| Hosting        | Vercel + Render      | Application deployment                    |

---

## 🔄 Donation Request Workflow

LifeDrop uses a structured donation request lifecycle.

```mermaid
flowchart TD
    A["Donor Creates Request"] --> B["Pending"]
    B --> C["Another Donor Confirms"]
    C --> D["In Progress"]
    D --> E["Done"]
    D --> F["Canceled"]
```

### Request Statuses

| Status      | Description                        |
| ----------- | ---------------------------------- |
| Pending     | Waiting for a donor to respond.    |
| In Progress | A donor has confirmed the request. |
| Done        | The donation has been completed.   |
| Canceled    | The request has been canceled.     |

---

## 📂 Project Structure

The following is a simplified overview of the frontend repository.

```text
LifeDrop-client/
│
├── public/
│   └── assets/
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── dashboard/
│   │   ├── donate/
│   │   ├── donations/
│   │   ├── admin/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── dashboard/
│   │   └── ...
│   │
│   └── lib/
│       ├── api/
│       └── ...
│
├── .env.example
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

_Note: This is a representative structure, not an exhaustive file listing._

---

## 🚀 Getting Started

Follow these steps to run LifeDrop frontend locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) — LTS recommended.
- npm.
- Git.
- A running LifeDrop backend server.

### 1. Clone the Repository

```bash
git clone https://github.com/sahedali0237/LifeDrop-client.git
```

### 2. Navigate to the Project

```bash
cd LifeDrop-client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the frontend project root using `.env.example` as a reference.

Example:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

Configure any additional environment variables required by the project's API proxy and authentication setup.

**Security considerations:**

- Never expose `STRIPE_SECRET_KEY` in frontend code.
- Never expose `STRIPE_WEBHOOK_SECRET` in frontend code.
- Never commit private environment files to GitHub.
- Only use `NEXT_PUBLIC_` variables for values intended to be publicly accessible.

### 5. Start the Development Server

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

Your LifeDrop frontend should now be running locally.

---

## 💳 Stripe Integration

LifeDrop supports optional one-time financial donations through Stripe Checkout.

### Test Mode

Use the following Stripe test card to simulate a successful payment.

| Field       | Value                 |
| ----------- | --------------------- |
| Card Number | `4242 4242 4242 4242` |
| Expiry Date | Any future date       |
| CVC         | Any three digits      |
| ZIP Code    | Any valid ZIP code    |

### Donation Routes

| Route              | Description                            |
| ------------------ | -------------------------------------- |
| `/donate`          | Financial donation page                |
| `/donate/success`  | Payment result and status verification |
| `/donate/cancel`   | Payment cancellation page              |
| `/donations`       | Personal donation history              |
| `/admin/donations` | Admin donation management              |

**Note:** Stripe test mode is intended for development and testing. Use production Stripe credentials for live payment processing.

---

## 📦 Available Scripts

| Command         | Description                          |
| --------------- | ------------------------------------ |
| `npm run dev`   | Start the development server         |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server          |

---

## ☁️ Deployment

LifeDrop uses the following deployment architecture:

| Service            | Platform      |
| ------------------ | ------------- |
| Frontend           | Vercel        |
| Backend            | Render        |
| Database           | MongoDB Atlas |
| Payment Processing | Stripe        |

### Frontend Deployment — Vercel

1. Push the latest frontend code to GitHub.
2. Import the LifeDrop Client repository into Vercel.
3. Configure the project root directory if necessary.
4. Add the required production environment variables.
5. Verify the API proxy configuration.
6. Ensure the backend allows requests from the production frontend domain.
7. Deploy the application.

### Backend Configuration

Make sure the backend:

- Is deployed and accessible.
- Uses the production MongoDB Atlas database.
- Has the correct CORS configuration.
- Has the required authentication and payment environment variables.
- Has its Stripe webhook endpoint configured correctly.
- Accepts requests from the deployed frontend.

---

## 🔗 Related Resources

| Resource            | Link                                                               |
| ------------------- | ------------------------------------------------------------------ |
| Frontend Repository | [LifeDrop Client](https://github.com/sahedali0237/LifeDrop-client) |
| Backend Repository  | [LifeDrop Server](https://github.com/sahedali0237/LifeDrop-server) |
| Next.js             | [Documentation](https://nextjs.org/docs)                           |
| React               | [Documentation](https://react.dev/)                                |
| TypeScript          | [Documentation](https://www.typescriptlang.org/docs/)              |
| Tailwind CSS        | [Documentation](https://tailwindcss.com/docs)                      |
| Better Auth         | [Documentation](https://www.better-auth.com/docs)                  |
| Stripe              | [Documentation](https://docs.stripe.com/)                          |
| Vercel              | [Documentation](https://vercel.com/docs)                           |

---

## 👨‍💻 Developer

<p align="center">
  <strong>Sahed Ali</strong>
  <br />
  Full-Stack Web Developer
  <br />
  Building modern and user-focused web applications.
</p>

<p align="center">
  <a href="https://github.com/sahedali0237">
    <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
  </a>
  <a href="https://www.linkedin.com/in/sahed-ali-dev/">
    <img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
  </a>
  <a href="https://sahed-ali.vercel.app/">
    <img src="https://img.shields.io/badge/Portfolio-Visit-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio" />
  </a>
</p>

---

## ❤️ Support the Mission

Every blood donor has the potential to save a life.

LifeDrop aims to make life-saving connections easier through technology, collaboration, and community participation.

If you appreciate this project, consider giving the repository a ⭐ on GitHub.

<p align="center">
  <strong>🩸 Donate Blood. Share Hope. Save Lives.</strong>
  <br />
  <sub>Designed and developed with ❤️ by Sahed Ali.</sub>
</p>

# URL Indexation Checker Backend

This is the robust backend service for the **URL Indexation Checker Dashboard**. Built with **NestJS** and **PostgreSQL**, it provides automated and manual monitoring of Google and Mock indexation statuses for up to 30 URLs.

---

## 🛠 Tech Stack
* **Framework**: NestJS (Node.js)
* **Database**: PostgreSQL (Relational Data Storage) 
* **ORM**: TypeORM (Entity Management)
* **Authentication**: Passport.js with JWT Strategy
* **Task Scheduling**: `@nestjs/schedule` (Cron)
* **File Processing**: `exceljs` (URL Sheet Management) 
* **Validation**: `class-validator` & `class-transformer`
* **Build in Pips**

---

## 🏗 Inter-Module Dependency Injection
The project is architected using a modular approach to ensure scalability and maintainability. It leverages **Inter-Module Dependency Injection** where:
* **AuthModule**: Depends on the `AdminService` from the **AdminModule** to validate administrative users during login.
* **IndexationModule**: Operates as a standalone service focused on URL processing and scheduling.
* **AppModule**: Acts as the central hub, importing all feature modules and establishing the global database connection.

---

## 📁 Project Structure
The `src` directory is organized by feature modules to separate concerns:
* **`src/auth`**: User authentication, JWT signing, and session logic.
* **`src/admin`**: Administrative management and user list retrieval.
* **`src/indexation`**: Core logic for URL management, Google status checking, and Excel processing.
* **`src/config`**: Centralized configuration using `appConfig` to manage environment variables.
* **`src/entity`**: TypeORM entity definitions representing the database schema.

---

## 🌍 Environment Configurations
The application uses a flexible configuration system that loads specific `.env` files based on the `ENV_MODE`:
* `.env.development`: Standard local development settings.
* `.env.production`: Optimized settings for live deployment.
* `.env.test`: Isolated database settings for automated testing.

### **appConfig Implementation**
Environment variables are parsed via a central `appConfig` object to ensure type safety (e.g., converting port strings to numbers) and providing default values if variables are missing.

---

## 📊 Database Schema: `url_indexation_record`
The database stores data using the `UrlIndexationRecord` entity with the following structure:

| Column Name | Type | Description |
| :--- | :--- | :--- |
| `id` | Integer | Primary Key (Auto-increment). |
| `url` | Varchar | The specific page URL to check. |
| `status` | Varchar | **Indexed**, **Not Indexed**, or **Invalid**. |
| `createdAt` | Timestamp | Date & time of the inital creation in **IST**. |
| `updatedAt` | Timestamp | Date & time of the last check in **IST**. |
| `indexationDetails` | Text | Optional notes regarding errors or timeout info. |

---

## 📡 API Endpoints

### **Auth Module**
* `POST /api/v1/auth/login`: Authenticates admins and returns a JWT token.
* `GET /api/v1/auth/logout`: Terminates the current session.

### **Admin Module**
* `GET /api/v1/user/admins`: Fetches all registered administrators.

### **Indexation Module**
* `GET /api/v1/indexation/urls`: Retrieves the list of URLs and their latest status by update time (Last Check Date).
* `POST /api/v1/indexation/urls/upload-excel`: Processes an uploaded sheet to update the URL list (Max 30 records).
* `POST /api/v1/indexation/urls/manual-check/:id`: Triggers an immediate manual check for a specific URL.
* `DELETE /api/v1/indexation/urls/:id`: Removes a specific URL from the monitoring list.

---

## ⏱ Scheduler Configuration (9:00 AM IST)
The system is configured to run an automatic check every day at **09:00 AM IST**.

### **Configuration Details**
The scheduler is implemented in `src/indexation/indexation.service.ts` using the `@Cron()` decorator:
* **Cron Expression**: `0 0 9 * * *` (Seconds, Minutes, Hours, Day of Month, Month, Day of Week).
* **Timezone**: The server's process timezone is set to `Asia/Colombo` in `main.ts` to ensure 9 AM matches **IST**.

### **How to Change the Schedule Time**
To update the schedule, locate the `@Cron` decorator and modify the expression. For example, to change the check to 10:30 AM:
`@Cron('0 30 10 * * *')`.

---

## ⚙️ Setup & Installation

1.  **Clone the project** and enter the backend directory.
2.  **Install dependencies**:
    ```bash
    $ npm install
    ```
3.  **Configure Environment**:
    Create a `.env.development` file at the root and add your PostgreSQL credentials. Ensure `DB_PASSWORD` is quoted if it contains special characters.
4.  **Run the Application**:
    ```bash
    $ npm run start:dev
    ```
    
---

## 📝 How Indexation is Checked
The status is determined via a **mocked service logic** for this assignment:
* The system validates the URL format; if invalid, it marks it as **"Invalid URL"** with a specific note.
* Valid URLs are processed to determine if they are **Indexed** or **Not Indexed** based on simulated parsing logic.
* The process includes built-in error handling to prevent system crashes during network or DNS failures.

---

## 📂 Sample Data Requirements
The provided sample data file includes:
* **10 Indexed URLs**: Active pages currently in the Google index.
* **10 Not Indexed URLs**: Valid pages that have not yet been indexed.
* **10 Fake/Invalid URLs**: Malformed strings and dead domains to demonstrate edge-case handling.

The project includes a pre-configured Excel file named Sample Data Url Checker.xlsx. This file is located within the application's public directory to ensure easy access for local testing and demonstration.

| Path Component | Name | Description |
| :--- | :--- | :--- |
| `Root Directory` | `nest.indexation.checker/` | The main project folder. |
| `📁 Public Folder` | `public/` | Directory for static assets and sample files. |
| `📄 Target File` | `Sample Data Url Checker.xlsx` | The Excel file containing 30 test URLs. |


---
---
---

# URL Indexation Checker Dashboard (Frontend)

This is the interactive React-based frontend for the **URL Indexation Checker Dashboard**. It provides a real-time interface to manage, visualize, and trigger indexation checks for websites, ensuring data transparency through advanced analytics. The application features a fully responsive design, optimized for seamless performance across desktop web, tablet, and mobile devices.

---

## 🛠 Tech Stack

* **Framework**: React.js (Vite)
* **Charts**: Chart.js / React-Chartjs-2 (Data Visualization)
* **Icons**: React Icons (Fi, Md, Io sets)
* **State Management**: React Hooks (useState, useEffect)
* **API Client**: Axios (Centralized API handling)
* **Notifications**: React Hot Toast

---

## 🏗 Project Structure

The frontend is organized into logical directories to separate UI components from business logic and API configurations.

* **`src/components`**: Contains reusable UI components and the main view layouts.
* **`src/api`**: Centralized API service modules for Auth, Admin, and Indexation logic. 
* **`src/assets`**: Static images and global styles.
* **`src/config`**: Global frontend configuration settings.
* **`public/`**: Stores static assets like the sample Excel data file. 


---

## 🖥 Dashboard View & Functionalities

### **1. Dashboard Overview**

The primary landing page provides a high-level summary of the system's current state.

* **Metric Cards**: Displays real-time counts for **Total URL Indexation**, **Indexed URLs**, **Not Indexed URLs**, and **Invalid/Pending URLs**. 

* **Visual Analytics**:
* **URL Indexation Status**: A Doughnut chart visualizing the breakdown of URL statuses. 

* **Monthly Indexation**: A Line chart showing long-term trends (partially mocked for visualization). 

* **Weekly Indexation Data**: A Bar chart displaying activity frequency over the current week. (partially mocked for visualization). 


### **2. Indexations Management**

A comprehensive interface to manage and audit specific URL records.

* **Summary Stats**: Dedicated cards for **Accepted**, **Rejected**, and **Pending** counts. 

* **Advanced Filtering**: Users can search by **ID**, **URL**, **Status**, or **Update Time**. 

* **Status Filter**: Dropdown to filter results by **All**, **Pending**, **Indexed**, **Not Indexed**, or **Invalid**. 

* **Bulk Operations**:
* **Import Excel**: Upload a sheet with up to **30 records** to seed the system. 

* **Export Excel**: Download the current results for offline reporting. 

* **Table Actions**: Each record supports a **Manual Re-run** (Play icon) and **Delete** action. 

* **Real-time Analytics Summary**: Displays the **Top Indexation Performance** and **Weekly Status** using real data fetched from the PostgreSQL backend. 


### **3. Add New Indexation**

A dedicated page to register individual URLs into the monitoring system in real-time.

* **Single URL Registration**: A streamlined form to add new entries without needing an Excel upload. 

* **Validation**: Built-in logic to ensure URLs follow the correct protocol before submission. 


---

## ⚙️ Setup & Installation

1. **Enter the frontend directory**:
```bash
$ cd react.indexation.checker

```


2. **Install dependencies**:
```bash
$ npm install

```


3. **Configure API URL**:
Ensure the `config.js` or `.env` file points to the backend (typically `http://localhost:4000/api/v1`).

4. **Run the Application**:
```bash
$ npm run dev

```


Once the application is running, the dashboard is accessible at:

> **Access URL**: [http://localhost:5173/](https://www.google.com/search?q=http://localhost:5173/)

---

## 📊 Sample Data Requirement

The system is designed to handle the specific sample data requirements provided in the assignment:

*  **10 Indexed URLs** (Green Status) 


*  **10 Not Indexed URLs** (Red Status) 


*  **10 Fake/Invalid URLs** (Grey Status) 



The pre-configured file `Sample Data Url Checker.xlsx` is available in the **public folder** of the backend and frontend project for testing these categories. 





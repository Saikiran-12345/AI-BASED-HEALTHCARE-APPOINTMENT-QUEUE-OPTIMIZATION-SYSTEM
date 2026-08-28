# AI-Based Healthcare Appointment & Queue Optimization System

An intelligent full-stack web application that streamlines hospital appointment booking, patient queue management, and provides AI/ML-powered predictions for waiting times, cancellations, and queue load.

## 🏗️ Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Frontend | React 19, TypeScript, Vite, React Router v7     |
| Backend  | Django 4.2, Django REST Framework, SQLite       |
| ML / AI  | scikit-learn, pandas, numpy, joblib             |
| Auth     | Token-based authentication (DRF TokenAuth)      |

---

## 📁 Project Structure

`
├── backend/          # Django REST API
│   ├── accounts/     # User authentication & roles
│   ├── appointments/ # Appointment booking & management
│   ├── departments/  # Hospital departments
│   ├── doctors/      # Doctor profiles & schedules
│   ├── queues/       # Patient queue management
│   ├── ml/           # ML models (waiting time, cancellation, queue load)
│   ├── analytics/    # Analytics & reporting
│   └── ...           # Other Django apps
└── frontend/         # React + TypeScript SPA
    └── src/
        ├── pages/    # Patient, Doctor, Receptionist, Admin pages
        ├── services/ # Typed API service layer
        └── components/ # Reusable UI components
`

---

## ⚙️ Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm 9+

---

### 🔧 Backend Setup (Django)

`ash
# 1. Navigate to backend folder
cd backend

# 2. Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Apply database migrations
python manage.py migrate

# 5. Create a superuser (admin account)
python manage.py createsuperuser

# 6. (Optional) Seed ML training data
python manage.py generate_ml_data
python manage.py train_ml_models

# 7. Start the Django development server
python manage.py runserver 8080
`

Backend will be available at: **http://127.0.0.1:8080**

---

### 🎨 Frontend Setup (React + Vite)

`ash
# 1. Navigate to frontend folder
cd frontend

# 2. Install Node dependencies
npm install

# 3. Start the development server
npm start
`

Frontend will be available at: **http://localhost:3000**

---

## 🚀 Running the Full Application

Open **two terminal windows**:

**Terminal 1 – Backend:**
`ash
cd backend
venv\Scripts\activate        # Windows
python manage.py runserver 8080
`

**Terminal 2 – Frontend:**
`ash
cd frontend
npm start
`

Then open your browser at → **http://localhost:3000**

---

## 🏗️ Build for Production

`ash
# Frontend production build
cd frontend
npm run build
# Output: frontend/dist/

# Backend (collect static files)
cd backend
python manage.py collectstatic
`

---

## 🧪 Running Tests

**Backend tests:**
`ash
cd backend
pytest
`

**Frontend tests:**
`ash
cd frontend
npm test
`

---

## 👥 User Roles

| Role         | Capabilities                                              |
|--------------|-----------------------------------------------------------|
| Patient      | Book appointments, view queue, medical records, billing   |
| Doctor       | View today appointments, manage patient queue, telehealth |
| Receptionist | Register patients, manage appointments & queue            |
| Admin        | Full system control, ML manager, audit logs, reports      |

---

## 🤖 ML Features

- **Waiting Time Prediction** – Estimates patient wait time based on queue load
- **Cancellation Prediction** – Predicts likelihood of appointment cancellation
- **Queue Load Forecasting** – Forecasts department queue load for scheduling

---

## 🔑 Default API Base URL

`
http://127.0.0.1:8080/api/
`

---

## 📦 Dependencies

### Backend (ackend/requirements.txt)
- Django >= 4.2
- djangorestframework >= 3.14
- scikit-learn >= 1.2
- pandas >= 2.0
- numpy >= 1.24

### Frontend (rontend/package.json)
- react, react-dom, react-router-dom
- recharts (charts)
- lucide-react (icons)
- vite, typescript (build tools)

---

## 📄 License

MIT License – free to use for academic and commercial purposes.

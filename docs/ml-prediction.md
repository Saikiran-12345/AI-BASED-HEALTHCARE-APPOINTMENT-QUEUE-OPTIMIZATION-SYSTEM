# ML Queue Prediction Module

## Models
Three scikit-learn models power the queue optimization:

### 1. Waiting Time Predictor (waiting_time_model.joblib)
- **Input features**: department, day_of_week, hour, current_queue_length
- **Output**: estimated wait time in minutes
- **Algorithm**: Random Forest Regressor

### 2. Cancellation Predictor (cancellation_model.joblib)
- **Input features**: patient_age, appointment_type, lead_time_days, past_no_shows
- **Output**: cancellation probability (0â€“1)
- **Algorithm**: Gradient Boosting Classifier

### 3. Queue Load Forecaster (queue_load_model.joblib)
- **Input features**: department, hour, day_of_week, season
- **Output**: predicted queue load category (LOW/MEDIUM/HIGH)
- **Algorithm**: Random Forest Classifier

## Training
`ash
cd backend
python manage.py generate_ml_data   # generate synthetic training data
python manage.py train_ml_models    # train and save all three models
`

## Retraining
Models should be retrained monthly using production data for best accuracy.

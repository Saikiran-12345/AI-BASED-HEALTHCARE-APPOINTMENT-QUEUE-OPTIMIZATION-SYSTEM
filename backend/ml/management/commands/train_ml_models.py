import os
import joblib
import pandas as pd
from django.core.management.base import BaseCommand
from django.conf import settings
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score, accuracy_score, classification_report

class Command(BaseCommand):
    help = 'Trains waiting-time, cancellation probability, and queue load forecasting models.'

    def handle(self, *args, **options):
        data_dir = os.path.join(settings.BASE_DIR, 'ml', 'data')
        models_dir = os.path.join(settings.BASE_DIR, 'ml', 'models')
        os.makedirs(models_dir, exist_ok=True)

        self.stdout.write("--- Training Waiting-Time Predictor ---")
        wt_path = os.path.join(data_dir, 'waiting_time_data.csv')
        if os.path.exists(wt_path):
            self.train_waiting_time(wt_path, os.path.join(models_dir, 'waiting_time_model.joblib'))
        else:
            self.stderr.write("Waiting-time training data not found. Run generate_ml_data first.")

        self.stdout.write("\n--- Training Cancellation Classifier ---")
        can_path = os.path.join(data_dir, 'cancellation_data.csv')
        if os.path.exists(can_path):
            self.train_cancellation(can_path, os.path.join(models_dir, 'cancellation_model.joblib'))
        else:
            self.stderr.write("Cancellation training data not found. Run generate_ml_data first.")

        self.stdout.write("\n--- Training Queue Load Forecaster ---")
        ql_path = os.path.join(data_dir, 'queue_load_data.csv')
        if os.path.exists(ql_path):
            self.train_queue_load(ql_path, os.path.join(models_dir, 'queue_load_model.joblib'))
        else:
            self.stderr.write("Queue-load training data not found. Run generate_ml_data first.")

        self.stdout.write(self.style.SUCCESS("\nAll ML models trained and saved successfully!"))

    def train_waiting_time(self, data_path, model_path):
        df = pd.read_csv(data_path)
        X = df.drop(columns=['actual_waiting_time'])
        y = df['actual_waiting_time']

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        model = RandomForestRegressor(n_estimators=50, random_state=42)
        model.fit(X_train, y_train)

        predictions = model.predict(X_test)
        mse = mean_squared_error(y_test, predictions)
        r2 = r2_score(y_test, predictions)

        self.stdout.write(f"Mean Squared Error: {mse:.4f}")
        self.stdout.write(f"R2 Score: {r2:.4f}")

        joblib.dump(model, model_path)
        self.stdout.write(f"Saved waiting-time model to: {model_path}")

    def train_cancellation(self, data_path, model_path):
        df = pd.read_csv(data_path)
        X = df.drop(columns=['is_cancelled'])
        y = df['is_cancelled']

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        model = RandomForestClassifier(n_estimators=50, random_state=42)
        model.fit(X_train, y_train)

        predictions = model.predict(X_test)
        acc = accuracy_score(y_test, predictions)

        self.stdout.write(f"Model Accuracy: {acc * 100:.2f}%")
        
        # Log classification report details in console
        report = classification_report(y_test, predictions)
        self.stdout.write(report)

        joblib.dump(model, model_path)
        self.stdout.write(f"Saved cancellation model to: {model_path}")

    def train_queue_load(self, data_path, model_path):
        df = pd.read_csv(data_path)
        X = df.drop(columns=['patient_count'])
        y = df['patient_count']

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        model = LinearRegression()
        model.fit(X_train, y_train)

        predictions = model.predict(X_test)
        mse = mean_squared_error(y_test, predictions)
        r2 = r2_score(y_test, predictions)

        self.stdout.write(f"Mean Squared Error: {mse:.4f}")
        self.stdout.write(f"R2 Score: {r2:.4f}")

        joblib.dump(model, model_path)
        self.stdout.write(f"Saved queue load model to: {model_path}")

import os
import random
from datetime import date, timedelta
import pandas as pd
import numpy as np
from django.core.management.base import BaseCommand
from django.conf import settings


class Command(BaseCommand):
    help = 'Generates synthetic datasets for training waiting-time, cancellation, and queue load ML models.'

    def handle(self, *args, **options):
        # Create directories if they do not exist
        data_dir = os.path.join(settings.BASE_DIR, 'ml', 'data')
        os.makedirs(data_dir, exist_ok=True)
        
        models_dir = os.path.join(settings.BASE_DIR, 'ml', 'models')
        os.makedirs(models_dir, exist_ok=True)

        self.stdout.write("Generating synthetic data for Waiting Time Prediction...")
        self.generate_waiting_time_data(os.path.join(data_dir, 'waiting_time_data.csv'))

        self.stdout.write("Generating synthetic data for Cancellation Prediction...")
        self.generate_cancellation_data(os.path.join(data_dir, 'cancellation_data.csv'))

        self.stdout.write("Generating synthetic data for Queue Load Forecasting...")
        self.generate_queue_load_data(os.path.join(data_dir, 'queue_load_data.csv'))

        self.stdout.write(self.style.SUCCESS("All synthetic ML datasets generated successfully!"))

    def generate_waiting_time_data(self, filepath):
        # 1000 samples
        n_samples = 1500
        
        queue_positions = np.random.randint(0, 15, n_samples)
        current_queue_sizes = queue_positions + np.random.randint(0, 5, n_samples)
        avg_consultation_times = np.random.choice([10.0, 15.0, 20.0], n_samples)
        hours = np.random.randint(8, 17, n_samples)  # 8 AM to 5 PM
        days = np.random.randint(0, 6, n_samples)  # Mon-Sat
        doc_exp = np.random.randint(1, 35, n_samples)
        dept_loads = np.random.randint(1, 10, n_samples)

        # actual_waiting_time = queue_position * avg_consultation_time - 0.2*doc_exp + 0.5*dept_load + noise
        noise = np.random.normal(0, 3, n_samples)
        actual_waiting_times = (queue_positions * avg_consultation_times) - (0.3 * doc_exp) + (0.8 * dept_loads) + noise
        
        # Clip negative waiting times to zero
        actual_waiting_times = np.clip(actual_waiting_times, 0, None)

        df = pd.DataFrame({
            'queue_position': queue_positions,
            'current_queue_size': current_queue_sizes,
            'avg_consultation_time': avg_consultation_times,
            'hour_of_day': hours,
            'day_of_week': days,
            'doctor_experience': doc_exp,
            'department_load': dept_loads,
            'actual_waiting_time': actual_waiting_times
        })
        df.to_csv(filepath, index=False)
        self.stdout.write(f"Saved waiting time data to: {filepath}")

    def generate_cancellation_data(self, filepath):
        n_samples = 2000
        
        lead_time_days = np.random.randint(0, 30, n_samples)
        # 0 = NEW, 1 = FOLLOW_UP, 2 = GENERAL
        appt_types = np.random.choice([0, 1, 2], n_samples, p=[0.5, 0.3, 0.2])
        days = np.random.randint(0, 7, n_samples)
        hours = np.random.randint(8, 17, n_samples)
        prev_no_shows = np.random.choice([0, 1, 2, 3], n_samples, p=[0.75, 0.15, 0.07, 0.03])
        patient_ages = np.random.randint(1, 90, n_samples)

        # Log odds of cancellation
        # Higher lead time and previous no shows increase cancellation probability
        log_odds = -2.0 + (0.08 * lead_time_days) + (0.8 * prev_no_shows) - (0.3 * appt_types) - (0.01 * patient_ages)
        probabilities = 1 / (1 + np.exp(-log_odds))
        
        # Generate binary targets based on probabilities
        is_cancelled = np.random.binomial(1, probabilities)

        df = pd.DataFrame({
            'lead_time_days': lead_time_days,
            'appointment_type': appt_types,
            'day_of_week': days,
            'hour_of_day': hours,
            'previous_no_shows': prev_no_shows,
            'patient_age': patient_ages,
            'is_cancelled': is_cancelled
        })
        df.to_csv(filepath, index=False)
        self.stdout.write(f"Saved cancellation data to: {filepath}")

    def generate_queue_load_data(self, filepath):
        n_days = 365
        
        # Daily features
        days_of_week = []
        months = []
        active_doctors = []
        is_holidays = []
        patient_counts = []

        start_date = date(2025, 1, 1)
        for i in range(n_days):
            current_date = start_date + timedelta(days=i)
            dow = current_date.weekday()
            month = current_date.month
            
            # Sunday has no/very few patients
            if dow == 6:
                docs = 0
                holiday = 1
                base_patients = random.randint(0, 3)
            else:
                docs = random.randint(3, 10)
                holiday = 1 if (random.random() < 0.05) else 0  # 5% chance of weekday holiday
                base_patients = 15 + docs * 5 - dow * 2 - (holiday * 20) + random.randint(-5, 5)
            
            days_of_week.append(dow)
            months.append(month)
            active_doctors.append(docs)
            is_holidays.append(holiday)
            patient_counts.append(max(0, base_patients))

        df = pd.DataFrame({
            'day_of_week': days_of_week,
            'month': months,
            'active_doctors': active_doctors,
            'is_holiday': is_holidays,
            'patient_count': patient_counts
        })
        df.to_csv(filepath, index=False)
        self.stdout.write(f"Saved queue load data to: {filepath}")

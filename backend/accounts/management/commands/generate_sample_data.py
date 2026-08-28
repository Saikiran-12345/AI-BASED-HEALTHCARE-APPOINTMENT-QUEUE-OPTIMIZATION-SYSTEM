import os
import random
from datetime import datetime, date, time, timedelta
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import transaction
from departments.models import Department
from patients.models import PatientProfile
from doctors.models import DoctorProfile, DoctorSchedule
from appointments.models import Appointment
from queues.models import QueueEntry
from notifications.models import Notification
from audit.models import AuditLog

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds the database with realistic synthetic healthcare data for demonstration purposes.'

    def handle(self, *args, **options):
        self.stdout.write("Seeding database...")
        
        self.clear_database()
        
        departments = self.create_departments()
        doctors = self.create_doctors(departments)
        self.create_doctor_schedules(doctors)
        patients = self.create_patients()
        
        self.create_appointments_and_queues(doctors, patients)
        
        self.stdout.write(self.style.SUCCESS("Database seeded successfully with sample data!"))

    def clear_database(self):
        self.stdout.write("Clearing existing data (except superusers)...")
        # Keep superusers intact
        User.objects.filter(is_superuser=False).delete()
        Department.objects.all().delete()
        # Other models delete automatically due to CASCADE, but just in case:
        PatientProfile.objects.all().delete()
        DoctorProfile.objects.all().delete()
        DoctorSchedule.objects.all().delete()
        Appointment.objects.all().delete()
        QueueEntry.objects.all().delete()
        Notification.objects.all().delete()
        AuditLog.objects.all().delete()

    def create_departments(self):
        self.stdout.write("Creating departments...")
        depts_data = [
            ('GEN', 'General Medicine', 'Primary healthcare and general health checks.'),
            ('CARD', 'Cardiology', 'Heart health, diagnostics, and cardiac treatments.'),
            ('DERM', 'Dermatology', 'Skin, hair, nails, and related disorders.'),
            ('ORTHO', 'Orthopedics', 'Musculoskeletal system, joints, and bone injuries.'),
            ('PEDI', 'Pediatrics', 'Infant, child, and adolescent healthcare.'),
            ('ENT', 'Otolaryngology (ENT)', 'Ear, nose, throat, head, and neck treatments.'),
            ('NEUR', 'Neurology', 'Brain, spinal cord, nerves, and neurological conditions.'),
            ('DENT', 'Dental', 'Oral care, dentistry, and orthodontic services.'),
            ('OPHTH', 'Ophthalmology', 'Eye care, vision tests, and ophthalmic treatments.')
        ]
        
        depts = []
        for code, name, desc in depts_data:
            dept = Department.objects.create(code=code, name=name, description=desc, is_active=True)
            depts.append(dept)
        return depts

    def create_doctors(self, departments):
        self.stdout.write("Creating doctor profiles...")
        first_names = ['John', 'Robert', 'Sarah', 'Emily', 'David', 'James', 'Linda', 'Patricia', 'Michael', 'Susan']
        last_names = ['Smith', 'Johnson', 'Miller', 'Davis', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Martin']
        specializations = {
            'GEN': 'Family Physician',
            'CARD': 'Interventional Cardiologist',
            'DERM': 'Clinical Dermatologist',
            'ORTHO': 'Orthopedic Surgeon',
            'PEDI': 'General Pediatrician',
            'ENT': 'ENT Specialist',
            'NEUR': 'Neurophysiologist',
            'DENT': 'General Dentist',
            'OPHTH': 'Optometrist'
        }

        doctors = []
        for i, dept in enumerate(departments):
            # Create 2 doctors per department
            for j in range(1, 3):
                idx = (i * 2 + j)
                username = f"doctor_{dept.code.lower()}_{j}"
                email = f"{username}@healthqueue.com"
                
                user = User.objects.create_user(
                    username=username,
                    email=email,
                    first_name=random.choice(first_names),
                    last_name=random.choice(last_names),
                    role=User.DOCTOR,
                    phone=f"+91 98765 0{idx:03d}"
                )
                user.set_password("doctor123")
                user.save()

                doc = DoctorProfile.objects.create(
                    user=user,
                    department=dept,
                    specialization=specializations.get(dept.code, 'Specialist'),
                    experience_years=random.randint(3, 28),
                    status='ACTIVE'
                )
                doctors.append(doc)
        return doctors

    def create_doctor_schedules(self, doctors):
        self.stdout.write("Creating doctor schedules...")
        for doc in doctors:
            # Doctors work Mon-Fri (0 to 4)
            for day in range(5):
                # Working hours: 09:00 to 13:00, and 14:00 to 17:00 (Break: 13:00 to 14:00)
                DoctorSchedule.objects.create(
                    doctor=doc,
                    day_of_week=day,
                    start_time=time(9, 0),
                    end_time=time(17, 0),
                    slot_duration=20,
                    break_start=time(13, 0),
                    break_end=time(14, 0),
                    max_appointments=20,
                    is_active=True
                )

    def create_patients(self):
        self.stdout.write("Creating patient profiles...")
        first_names = ['Amit', 'Raj', 'Pooja', 'Neha', 'Rohan', 'Karan', 'Simran', 'Sunita', 'Vikram', 'Anjali', 'Deepak', 'Sanjay', 'Preeti', 'Vijay', 'Kiran']
        last_names = ['Sharma', 'Verma', 'Kumar', 'Singh', 'Gupta', 'Patel', 'Joshi', 'Reddy', 'Mehta', 'Nair', 'Rao', 'Choudhary', 'Mishra', 'Sen', 'Das']
        genders = ['MALE', 'FEMALE', 'OTHER']
        addresses = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Lucknow']

        patients = []
        for i in range(1, 31):
            username = f"patient_{i}"
            email = f"patient{i}@gmail.com"
            
            user = User.objects.create_user(
                username=username,
                email=email,
                first_name=random.choice(first_names),
                last_name=random.choice(last_names),
                role=User.PATIENT,
                phone=f"+91 99999 {i:05d}"
            )
            user.set_password("patient123")
            user.save()

            dob = date.today() - timedelta(days=random.randint(18*365, 75*365))
            
            pat = PatientProfile.objects.create(
                user=user,
                date_of_birth=dob,
                gender=random.choice(genders),
                address=f"{random.randint(1, 100)}, Street Name, {random.choice(addresses)}",
                emergency_contact_name=f"Contact Person {i}",
                emergency_contact_phone=f"+91 98888 {i:05d}"
            )
            patients.append(pat)
        return patients

    def create_appointments_and_queues(self, doctors, patients):
        self.stdout.write("Creating appointments and queue records...")
        today = date.today()
        
        # We also need a Receptionist and Admin user for demonstration
        receptionist_user = User.objects.create_user(
            username="receptionist",
            email="receptionist@healthqueue.com",
            first_name="Alice",
            last_name="Receptionist",
            role=User.RECEPTIONIST,
            phone="+91 90000 12345"
        )
        receptionist_user.set_password("receptionist123")
        receptionist_user.save()

        admin_user = User.objects.create_user(
            username="admin",
            email="admin@healthqueue.com",
            first_name="Super",
            last_name="Admin",
            role=User.ADMIN,
            phone="+91 90000 54321"
        )
        admin_user.set_password("admin123")
        admin_user.save()

        # Let's seed past appointments (30 days ago to yesterday)
        for i in range(1, 16):
            appt_date = today - timedelta(days=i)
            # Check if weekday (doctors only work Mon-Fri)
            if appt_date.weekday() > 4:
                continue

            for _ in range(random.randint(3, 8)):
                doc = random.choice(doctors)
                patient = random.choice(patients)
                
                # Pick working time
                appt_time = time(random.choice([9, 10, 11, 12, 14, 15, 16]), random.choice([0, 20, 40]))
                
                status_choice = random.choice(['COMPLETED', 'CANCELLED', 'NO_SHOW'])
                reason = "Routine checkup and consultation."

                try:
                    appt = Appointment.objects.create(
                        patient=patient,
                        doctor=doc,
                        department=doc.department,
                        date=appt_date,
                        time_slot=appt_time,
                        appointment_type=random.choice(['NEW', 'FOLLOW_UP', 'GENERAL']),
                        status=status_choice,
                        reason=reason,
                        cancellation_reason="Patient was busy." if status_choice == 'CANCELLED' else None
                    )
                    
                    # Create corresponding completed queue records if appointment completed
                    if status_choice == 'COMPLETED':
                        arr_time = datetime.combine(appt_date, appt_time) - timedelta(minutes=random.randint(5, 30))
                        start_time = datetime.combine(appt_date, appt_time) + timedelta(minutes=random.randint(0, 15))
                        end_time = start_time + timedelta(minutes=random.randint(10, 25))
                        
                        QueueEntry.objects.create(
                            appointment=appt,
                            patient=patient,
                            doctor=doc,
                            department=doc.department,
                            queue_number="Q-OLD",
                            arrival_time=arr_time,
                            start_time=start_time,
                            end_time=end_time,
                            status='COMPLETED',
                            estimated_waiting_time=random.randint(10, 40)
                        )
                except Exception:
                    # Skip duplicate slots
                    continue

        # Let's seed today's appointments and queues
        # Doctors working today
        if today.weekday() <= 4:
            today_docs = doctors[:6]  # Select first 6 doctors
            for doc in today_docs:
                # Create a sequence of 6 appointments for this doctor today
                times = [time(9, 0), time(9, 20), time(9, 40), time(10, 0), time(10, 20), time(10, 40)]
                
                for idx, t in enumerate(times):
                    patient = patients[idx % len(patients)]
                    
                    # Distribute status: 
                    # 1st-2nd: Completed
                    # 3rd: In progress
                    # 4th: Arrived/Waiting
                    # 5th-6th: Scheduled (future)
                    if idx in [0, 1]:
                        appt_status = 'COMPLETED'
                    elif idx == 2:
                        appt_status = 'IN_PROGRESS'
                    elif idx == 3:
                        appt_status = 'ARRIVED'
                    else:
                        appt_status = 'SCHEDULED'

                    try:
                        appt = Appointment.objects.create(
                            patient=patient,
                            doctor=doc,
                            department=doc.department,
                            date=today,
                            time_slot=t,
                            appointment_type='GENERAL',
                            status=appt_status,
                            reason="Consultation regarding general wellness."
                        )

                        # Create queue records for completed, in_progress, and arrived today
                        if appt_status in ['COMPLETED', 'IN_PROGRESS', 'ARRIVED']:
                            arr_dt = datetime.combine(today, t) - timedelta(minutes=15)
                            
                            q_status_map = {
                                'COMPLETED': 'COMPLETED',
                                'IN_PROGRESS': 'IN_PROGRESS',
                                'ARRIVED': 'WAITING'
                            }
                            
                            start_dt = datetime.combine(today, t) if appt_status != 'ARRIVED' else None
                            end_dt = start_dt + timedelta(minutes=15) if appt_status == 'COMPLETED' else None

                            QueueEntry.objects.create(
                                appointment=appt,
                                patient=patient,
                                doctor=doc,
                                department=doc.department,
                                queue_number=f"Q-{idx + 1:03d}",
                                arrival_time=arr_dt,
                                start_time=start_dt,
                                end_time=end_dt,
                                status=q_status_map[appt_status],
                                estimated_waiting_time=idx * 20
                            )
                    except Exception:
                        continue

        # Let's seed future appointments (tomorrow and day after)
        for i in range(1, 3):
            appt_date = today + timedelta(days=i)
            if appt_date.weekday() > 4:
                continue

            for _ in range(5):
                doc = random.choice(doctors)
                patient = random.choice(patients)
                appt_time = time(random.choice([10, 11, 14, 15]), random.choice([0, 20, 40]))
                
                try:
                    Appointment.objects.create(
                        patient=patient,
                        doctor=doc,
                        department=doc.department,
                        date=appt_date,
                        time_slot=appt_time,
                        appointment_type='NEW',
                        status='SCHEDULED',
                        reason="Initial health consultation."
                    )
                except Exception:
                    continue

        # Add some notifications
        for pat in patients[:5]:
            Notification.objects.create(
                user=pat.user,
                title="Welcome to HealthQueue AI",
                message="Your health profile has been registered in the queue optimization system."
            )

        # Add audit logs
        AuditLog.objects.create(
            user=admin_user,
            action='SYSTEM_SEED',
            module='ADMIN',
            description="System successfully seeded with mock patient, doctor, and schedule data."
        )

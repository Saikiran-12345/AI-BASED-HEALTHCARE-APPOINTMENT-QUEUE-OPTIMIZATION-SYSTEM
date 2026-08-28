# Doctor Schedule Management

## Overview
Doctors can manage their weekly availability through the Schedule page.

## Features
- Set daily working hours per day of the week
- Define slot duration (default: 30 minutes)
- Block out leave/holidays
- View booked vs available slots at a glance

## API Endpoints
- GET /api/doctors/schedules/ â€“ list all schedules for logged-in doctor
- POST /api/doctors/schedules/ â€“ create a new schedule entry
- PATCH /api/doctors/schedules/{id}/ â€“ update an existing schedule
- DELETE /api/doctors/schedules/{id}/ â€“ remove a schedule entry

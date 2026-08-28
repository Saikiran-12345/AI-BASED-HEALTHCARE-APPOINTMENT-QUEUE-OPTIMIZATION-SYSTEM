# Receptionist Queue Management

## Overview
Receptionists can manage the live patient queue for each doctor/department.

## Features
- Add walk-in patients to the queue
- Change patient queue status: WAITING â†’ IN_CONSULTATION â†’ DONE
- Reorder patients in the queue (priority override)
- View real-time average wait time per department (ML-powered)

## Queue Status Flow
`
WAITING â†’ IN_CONSULTATION â†’ DONE
        â†˜ NO_SHOW (if patient does not arrive)
`

## API Endpoints
- GET /api/queues/ â€“ list current queue entries
- POST /api/queues/ â€“ add patient to queue
- PATCH /api/queues/{id}/ â€“ update queue entry status
- DELETE /api/queues/{id}/ â€“ remove from queue

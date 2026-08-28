// Patient portal feature flags and constants
export const PATIENT_CONFIG = {
  // Maximum appointments a patient can book in one month
  MAX_MONTHLY_BOOKINGS: 5,
  // Appointment reminder lead time in hours
  REMINDER_HOURS_BEFORE: 24,
  // Allowed appointment statuses shown in patient view
  VISIBLE_STATUSES: ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'],
};

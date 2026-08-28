// Receptionist queue management constants
export const QUEUE_CONFIG = {
  // Auto-refresh interval for live queue view (ms)
  REFRESH_INTERVAL_MS: 15000,
  // Queue entry statuses
  STATUS: {
    WAITING: 'WAITING',
    IN_CONSULTATION: 'IN_CONSULTATION',
    DONE: 'DONE',
    NO_SHOW: 'NO_SHOW',
  },
  // Maximum queue length before showing HIGH LOAD warning
  HIGH_LOAD_THRESHOLD: 10,
};

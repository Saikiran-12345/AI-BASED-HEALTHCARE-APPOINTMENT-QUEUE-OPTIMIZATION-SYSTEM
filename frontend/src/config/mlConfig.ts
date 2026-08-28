// ML feature configuration
export const ML_CONFIG = {
  // Confidence threshold to show cancellation warning to doctor
  CANCELLATION_WARN_THRESHOLD: 0.65,
  // Queue load thresholds
  QUEUE_LOAD: {
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
  },
  // Refresh interval for ML predictions (ms)
  PREDICTION_REFRESH_MS: 30000,
};

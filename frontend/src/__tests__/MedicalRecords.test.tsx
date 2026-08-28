import { describe, test, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import MedicalRecords from '../pages/patient/MedicalRecords';

vi.mock('../services/medicalRecordApi', () => ({
  medicalRecordApi: {
    list: vi.fn(() => Promise.resolve([
      {
        id: 1,
        doctor_name: 'Dr. Gregory House',
        diagnosis: 'Lupus',
        symptoms: 'Fever, joint pain',
        treatment_plan: 'Steroids',
        created_at: '2026-08-28T12:00:00Z'
      }
    ])),
  }
}));

describe('MedicalRecords Page Tests', () => {
  test('Renders page headers and clinical grid', async () => {
    render(<MedicalRecords />);
    expect(screen.getByText(/loading medical records/i)).toBeInTheDocument();
    const diagnosis = await screen.findByText('Lupus');
    expect(diagnosis).toBeInTheDocument();
    expect(screen.getByText('Dr. Gregory House')).toBeInTheDocument();
  });
});

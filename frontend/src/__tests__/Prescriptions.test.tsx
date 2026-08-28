import { describe, test, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import Prescriptions from '../pages/patient/Prescriptions';

vi.mock('../services/prescriptionApi', () => ({
  prescriptionApi: {
    list: vi.fn(() => Promise.resolve([
      {
        id: 1,
        medication_name: 'Lupus Cure',
        dosage: '10mg',
        frequency: 'Daily',
        duration: '30 Days',
        doctor_name: 'Dr. House',
        instructions: 'Take after meals'
      }
    ])),
  }
}));

describe('Prescriptions Page Tests', () => {
  test('Renders prescriptions records lists', async () => {
    render(<Prescriptions />);
    const medication = await screen.findByText('Lupus Cure');
    expect(medication).toBeInTheDocument();
    expect(screen.getByText('Take after meals')).toBeInTheDocument();
  });
});

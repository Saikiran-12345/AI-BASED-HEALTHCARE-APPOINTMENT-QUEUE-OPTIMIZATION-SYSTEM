import { describe, test, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import LabTests from '../pages/patient/LabTests';

vi.mock('../services/labTestApi', () => ({
  labTestApi: {
    listOrders: vi.fn(() => Promise.resolve([
      {
        id: 1,
        test_name: 'Lipid Profile',
        doctor_name: 'Dr. House',
        status: 'COMPLETED',
        ordered_date: '2026-08-28T00:00:00Z',
        result: { findings_summary: 'Normal cholesterol' }
      }
    ])),
  }
}));

describe('LabTests Page Tests', () => {
  test('Renders laboratory diagnostic orders', async () => {
    render(<LabTests />);
    const testName = await screen.findByText('Lipid Profile');
    expect(testName).toBeInTheDocument();
    expect(screen.getByText('Normal cholesterol')).toBeInTheDocument();
  });
});

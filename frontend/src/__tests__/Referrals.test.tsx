import { describe, test, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import Referrals from '../pages/patient/Referrals';

vi.mock('../services/referralApi', () => ({
  referralApi: {
    list: vi.fn(() => Promise.resolve([
      {
        id: 1,
        from_doctor_name: 'Dr. House',
        to_doctor_name: 'Dr. Foreman',
        department_name: 'Neurology',
        reason: 'MRI scan analysis',
        status: 'PENDING',
        created_at: '2026-08-28T12:00:00Z'
      }
    ])),
  }
}));

describe('Referrals Page Tests', () => {
  test('Renders referral items', async () => {
    render(<Referrals />);
    const reason = await screen.findByText('MRI scan analysis');
    expect(reason).toBeInTheDocument();
    expect(screen.getByText(/Neurology/)).toBeInTheDocument();
  });
});

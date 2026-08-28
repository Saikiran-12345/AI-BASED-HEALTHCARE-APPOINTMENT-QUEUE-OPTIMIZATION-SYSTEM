import { describe, test, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import Telehealth from '../pages/doctor/Telehealth';

vi.mock('../services/telehealthApi', () => ({
  telehealthApi: {
    list: vi.fn(() => Promise.resolve([
      {
        id: 1,
        appointment_code: 'A-10001',
        patient_name: 'John Doe',
        status: 'SCHEDULED',
        meeting_link: 'http://localhost/mock-video'
      }
    ])),
  }
}));

describe('Telehealth Consultation Rooms Tests', () => {
  test('Renders active virtual list', async () => {
    render(<Telehealth />);
    const nameElem = await screen.findByText('John Doe');
    expect(nameElem).toBeInTheDocument();
  });
});

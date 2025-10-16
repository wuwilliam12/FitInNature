import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Events from '../pages/activities_events/Events';

global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve({
        items: [],
        total_pages: 1,
        total_items: 0,
      }),
  })
);

describe('Events Component', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it('renders loading state initially', () => {
    render(
      <BrowserRouter>
        <Events />
      </BrowserRouter>
    );
    expect(screen.getByText(/Loading events/i)).toBeInTheDocument();
  });

  it('renders events data after loading', async () => {
    const mockData = {
      items: [
        {
          id: '1',
          name: 'Test Event',
          type: 'Hiking',
          date: '2025-10-16',
          location: 'Test Location',
          cost: 'Free',
        },
      ],
      total_pages: 1,
      total_items: 1,
    };

    fetch.mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockData),
      })
    );

    render(
      <BrowserRouter>
        <Events />
      </BrowserRouter>
    );

    expect(await screen.findByText('Test Event')).toBeInTheDocument();
  });

  it('sorts events correctly', async () => {
    const mockData = {
      items: [
        {
          id: '1',
          name: 'A Event',
          type: 'Hiking',
          date: '2025-10-16',
        },
        {
          id: '2',
          name: 'B Event',
          type: 'Camping',
          date: '2025-10-15',
        },
      ],
      total_pages: 1,
      total_items: 2,
    };

    fetch.mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockData),
      })
    );

    render(
      <BrowserRouter>
        <Events />
      </BrowserRouter>
    );

    const sortSelect = await screen.findByLabelText(/Sort by:/i);
    fireEvent.change(sortSelect, { target: { value: 'name' } });

    const headings = await screen.findAllByRole('heading', { level: 5 });
    expect(headings[0].textContent).toContain('Name: A Event');
    expect(headings[1].textContent).toContain('Name: B Event');
  });
});
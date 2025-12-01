import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import Visitor_Centers from '../pages/visitor_centers/Visitor_Centers';
import { useModel } from '../util/useModel';

jest.mock('../util/useModel', () => ({
  useModel: jest.fn(),
}));

const mockModel = {
  loading: false,
  instances: [
    {
      id: '1',
      name: 'Alpha VC',
      state: 'CA',
      filtered_amenities: 'Parking\nRestrooms',
      todayshours: '9am - 5pm',
      contactphone: '123',
      contactemail: 'a@vc.com',
      proximity: 5,
    },
    {
      id: '2',
      name: 'Beta VC',
      state: 'NY',
      filtered_amenities: 'Picnic Area',
      todayshours: '10am - 6pm',
      contactphone: '456',
      contactemail: 'b@vc.com',
      proximity: 10,
    },
  ],
  page: 1,
  totalPages: 3,
  searchTerm: '',
  setPage: jest.fn(),

  selectedStates: new Set(),
  selectedAmenities: new Set(),
  cost: 'all',
};

const renderCenters = () =>
  render(
    <BrowserRouter>
      <Visitor_Centers />
    </BrowserRouter>
  );

describe('Visitor_Centers Component', () => {
  beforeEach(() => {
    useModel.mockReturnValue({ ...mockModel });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('shows loading spinner initially', () => {
    useModel.mockReturnValue({ ...mockModel, loading: true, instances: [] });
    renderCenters();
    expect(screen.getByText(/loading visitor centers/i)).toBeInTheDocument();
  });

  it('renders visitor centers and pagination buttons', async () => {
    renderCenters();

    await waitFor(() => {
      expect(screen.getByText('Alpha VC')).toBeInTheDocument();
      expect(screen.getByText('Beta VC')).toBeInTheDocument();
    });

    const pageLabel = screen.getByText((content, node) => {
      return node?.textContent === `Page ${mockModel.page} of ${mockModel.totalPages}`;
    });
    expect(pageLabel).toBeInTheDocument();

    const prevButton = screen.getByRole('button', { name: '‹' });
    const nextButton = screen.getByRole('button', { name: '›' });

    expect(prevButton).toBeDisabled();
    expect(nextButton).not.toBeDisabled();
  });
});

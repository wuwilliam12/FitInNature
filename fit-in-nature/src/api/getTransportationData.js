const TRANSITLAND_API_KEY = '2LTKsCEW7uLU0ku8y363wdyUC7zkhrWu';
const TRANSITLAND_BASE_URL = 'https://transit.land/api/v2/rest';

export async function fetchNearbyRoutes(lat, lon, radius = 1000) {
  const url = `${TRANSITLAND_BASE_URL}/routes?lat=${lat}&lon=${lon}&radius=${radius}&apikey=${TRANSITLAND_API_KEY}&limit=20`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Transitland API error: ${response.status}`);
    }
    const data = await response.json();
    return data.routes || [];
  } catch (error) {
    console.error('Error fetching transit routes:', error);
    return [];
  }
}

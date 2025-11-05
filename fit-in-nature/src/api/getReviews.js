export async function getReviews(targetType, targetId) {
  try {
    const baseUrl =
      process.env.NODE_ENV === 'production'
        ? 'https://cs373-backend.fitinnature.me'
        : 'http://localhost:8080';

    const response = await fetch(
      `${baseUrl}/api/reviews?targetType=${encodeURIComponent(
        targetType
      )}&targetId=${encodeURIComponent(targetId)}`
    );

    if (!response.ok) throw new Error(`Failed to fetch reviews (status ${response.status})`);

    const data = await response.json();
    return data.reviews || [];
  } catch (err) {
    console.error('Error fetching reviews:', err);
    return [];
  }
}

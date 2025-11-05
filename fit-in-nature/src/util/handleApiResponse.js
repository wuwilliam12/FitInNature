import toast from 'react-hot-toast';

export async function handleApiResponse(res, defaultErrorMsg, defaultSuccessMsg) {
  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const userMsg = json.error || defaultErrorMsg;
    console.error('API request failed:', {
      status: res.status,
      statusText: res.statusText,
      body: json,
    });
    toast.error(userMsg);
    throw new Error(`${userMsg}: ${res.status || res.statusText}`);
  }

  toast.success(json.message || defaultSuccessMsg);
  return json;
}

export function getErrorMessage(err, fallback = 'Something went wrong.') {
  const data = err?.response?.data;
  if (data) {
    if (data.fieldErrors && typeof data.fieldErrors === 'object') {
      const details = Object.entries(data.fieldErrors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(' • ');
      if (details) {
        return data.message ? `${data.message} (${details})` : details;
      }
    }
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
    if (typeof data === 'string' && data.trim()) {
      return data;
    }
  }
  return err?.message || fallback;
}

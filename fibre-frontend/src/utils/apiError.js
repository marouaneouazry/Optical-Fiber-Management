export function getApiError(err, fallback = 'Une erreur est survenue') {
  return err?.response?.data?.message || fallback;
}

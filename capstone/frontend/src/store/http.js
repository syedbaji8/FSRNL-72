// turn axios errors into Error(message) using the backend's message/errors
export const call = (request) =>
  request.then(
    (r) => r.data,
    (e) => {
      const d = e.response?.data;
      throw new Error(d?.errors?.join(", ") || d?.message || e.message);
    },
  );

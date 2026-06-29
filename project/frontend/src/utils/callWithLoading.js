async function callWithLoading(fn, setLoading) {
  setLoading(true);
  try {
    return await fn();
  } finally {
    setLoading(false);
  }
}

export default callWithLoading
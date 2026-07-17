async function callWithLoading(fn, setLoading) {
  setLoading(true);
  try {
    await fn()
    return true
  } catch {
    return false
  }
  finally {
    setLoading(false);
  }
}

export default callWithLoading
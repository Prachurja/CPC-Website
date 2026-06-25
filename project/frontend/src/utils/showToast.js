import { toast } from "sonner";

export const showToast = (response, status) => {
  const message = response?.message;
  const messages = Array.isArray(message) ? message : message ? [message] : null;


  if (status >= 200 && status < 300) {
    const fallback = `Unknown ${status} success (lol)`;
    (messages ?? [fallback]).forEach(msg => toast.success(msg));
  } else if (status >= 400 && status < 500) {
    const fallback = `Unknown ${status} error`;
    (messages ?? [fallback]).forEach((msg, i) => setTimeout(() => toast.error(msg), i * 1500));
  } else if (status >= 500) {
    const fallback = `Unknown ${status} error`;
    (messages ?? [fallback]).forEach(msg => toast.error(msg));
  }
};
// Backend error responses look like either:
//   { success: false, message: "Cannot delete department with linked entities.", data: {} }
//   { success: false, message: "Validation error", data: { errors: { field: ["msg"] } } }
// Pulls out the most specific message available instead of a generic fallback.
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const payload = err?.response?.data
  const fieldErrors = payload?.data?.errors
  if (fieldErrors) {
    const first = Object.values(fieldErrors)[0]
    return Array.isArray(first) ? first[0] : String(first)
  }
  if (payload?.message) return payload.message
  return fallback
}

import api from './api'

export async function login(email, password) {
  // res.data is already unwrapped by the interceptor: { access, refresh, user }
  const { data } = await api.post('/auth/login/', { email, password })
  const { access, refresh, user } = data
  localStorage.setItem('access', access)
  localStorage.setItem('refresh', refresh)
  localStorage.setItem('user', JSON.stringify(user))
  return user
}

export async function signup({ organizationName, name, email, password }) {
  const { data } = await api.post('/auth/signup/', {
    organization_name: organizationName,
    name,
    email,
    password,
  })
  const { access, refresh, user } = data
  localStorage.setItem('access', access)
  localStorage.setItem('refresh', refresh)
  localStorage.setItem('user', JSON.stringify(user))
  return user
}

export async function fetchMe() {
  // res.data is already unwrapped by the interceptor — this IS the user object
  const { data: user } = await api.get('/auth/me/')
  localStorage.setItem('user', JSON.stringify(user))
  return user
}

export async function logout() {
  localStorage.removeItem('access')
  localStorage.removeItem('refresh')
  localStorage.removeItem('user')
}

export async function requestPasswordReset(email) {
  const { data } = await api.post('/auth/forgot-password/', { email })
  return data
}

export async function verifyResetOtp({ email, otp }) {
  const { data } = await api.post('/auth/verify-otp/', { email, otp })
  return data
}

export async function resetPassword({ email, otp, newPassword }) {
  const { data } = await api.post('/auth/reset-password/', {
    email,
    otp,
    new_password: newPassword,
  })
  return data
}
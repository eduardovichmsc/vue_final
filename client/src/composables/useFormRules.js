export function useFormRules() {
  const required = (label) => ({
    required: true,
    message: `${label} is required`,
    trigger: ['blur', 'change'],
  })
  const email = { type: 'email', message: 'Enter a valid email', trigger: 'blur' }
  const password = { min: 6, message: 'Password must be at least 6 characters', trigger: 'blur' }
  const url = { type: 'url', message: 'Enter a valid URL (https://...)', trigger: 'blur' }
  const min = (n, label = 'This field') => ({
    min: n,
    message: `${label} must be at least ${n} characters`,
    trigger: 'blur',
  })
  const max = (n, label = 'This field') => ({
    max: n,
    message: `${label} must be at most ${n} characters`,
    trigger: 'blur',
  })

  const confirmPassword = (getPassword) => ({
    trigger: 'blur',
    validator: (_rule, value) =>
      value && value !== getPassword()
        ? Promise.reject('Passwords do not match')
        : Promise.resolve(),
  })

  return { required, email, password, url, min, max, confirmPassword }
}

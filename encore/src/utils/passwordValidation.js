export const PASSWORD_RULES = [
  { key: 'minLength', label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { key: 'uppercase', label: 'An uppercase letter (A–Z)', test: (v) => /[A-Z]/.test(v) },
  { key: 'lowercase', label: 'A lowercase letter (a–z)', test: (v) => /[a-z]/.test(v) },
  { key: 'number', label: 'A number (0–9)', test: (v) => /\d/.test(v) },
  { key: 'special', label: 'A special character (!@#$%^&*...)', test: (v) => /[^A-Za-z0-9\s]/.test(v) },
];

export function validatePassword(password) {
  const results = PASSWORD_RULES.map((rule) => ({
    ...rule,
    met: rule.test(password || ''),
  }));
  const unmet = results.filter((rule) => !rule.met);
  return {
    valid: unmet.length === 0,
    results,
    message: unmet.length
      ? `Password must include: ${unmet.map((r) => r.label.toLowerCase()).join(', ')}.`
      : '',
  };
}

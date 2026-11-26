export const genderLabels = {
  male: 'זכר',
  female: 'נקבה',
}

export const roleLabels = {
  user: 'משתמש',
  admin: 'מנהל',
}

// Age in whole years on the given date. birthDate is 'YYYY-MM-DD'.
export function getAge(birthDate, today = new Date()) {
  const [year, month, day] = birthDate.split('-').map(Number)
  let age = today.getFullYear() - year
  const beforeBirthday =
    today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)
  if (beforeBirthday) age -= 1
  return age
}

// 'YYYY-MM-DD' -> 'DD/MM/YYYY', the usual Israeli format.
export function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

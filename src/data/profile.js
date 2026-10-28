export const profileStorageKey = 'shoe-store-demo-profile-v1';

export const genderOptions = [
  { value: '', label: 'Select gender' },
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
];

export const defaultProfile = {
  username: 'Member', birthday: '', gender: '', avatar: '',
};

export function accountName(user) {
  const fullName = [user?.first_name, user?.last_name].filter((part) => typeof part === 'string').join(' ').trim();
  return [user?.name, fullName, user?.username, user?.email?.split?.('@')[0]]
    .find((value) => typeof value === 'string' && value.trim())?.trim() || 'Member';
}

export function getProfileStorageKey(user) {
  if ((typeof user?.id === 'string' && user.id.trim()) || (typeof user?.id === 'number' && Number.isSafeInteger(user.id))) {
    return `${profileStorageKey}:id:${encodeURIComponent(String(user.id).trim())}`;
  }
  if (typeof user?.email === 'string' && user.email.trim()) return `${profileStorageKey}:email:${encodeURIComponent(user.email.trim().toLowerCase())}`;
  return null;
}

export function localDateString(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function isValidBirthday(value) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900-01-01' || value > localDateString()) return false;
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && localDateString(date) === value;
}

export function readProfile(user) {
  const name = accountName(user).slice(0, 30);
  const defaults = { ...defaultProfile, username: name.length >= 2 ? name : 'Member' };
  try {
    const key = getProfileStorageKey(user);
    if (!key) return defaults;
    const stored = JSON.parse(localStorage.getItem(key));
    if (!stored || typeof stored !== 'object') return defaults;
    return {
      username: typeof stored.username === 'string' && stored.username.trim().length >= 2
        && stored.username.trim().length <= 30 ? stored.username.trim() : defaults.username,
      birthday: typeof stored.birthday === 'string' && isValidBirthday(stored.birthday) ? stored.birthday : '',
      gender: genderOptions.some((option) => option.value === stored.gender) ? stored.gender : '',
      avatar: typeof stored.avatar === 'string' && stored.avatar.length < 1_000_000
        && /^data:image\/(png|jpeg|webp);base64,/.test(stored.avatar) ? stored.avatar : '',
    };
  } catch {
    return defaults;
  }
}

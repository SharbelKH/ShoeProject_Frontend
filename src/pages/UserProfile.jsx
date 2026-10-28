import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../data/orderHistory';
import { genderOptions, isValidBirthday, localDateString, profileStorageKey, readProfile } from '../data/profile';

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => [...word][0]).join('').toUpperCase() || 'U';
}

export default function UserProfile() {
  const [orders] = useState(getOrders);
  const [savedProfile, setSavedProfile] = useState(readProfile);
  const [draft, setDraft] = useState(() => ({ ...savedProfile }));
  const [feedback, setFeedback] = useState(null);
  const [avatarError, setAvatarError] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const avatarInput = useRef(null);
  const uploadVersion = useRef(0);
  const hasChanges = Object.keys(draft).some((key) => draft[key] !== savedProfile[key]);

  function updateField(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
    setFeedback(null);
  }

  function chooseAvatar(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const version = ++uploadVersion.current;
    setAvatarBusy(false);
    setFeedback(null);
    setAvatarError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAvatarError('Choose a JPG, PNG or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Choose an image smaller than 2 MB.');
      return;
    }
    setAvatarBusy(true);
    const reader = new FileReader();
    function fail() {
      if (version !== uploadVersion.current) return;
      setAvatarError('This image could not be opened. Please choose another file.');
      setAvatarBusy(false);
    }
    reader.onerror = fail;
    reader.onload = () => {
      const image = new Image();
      image.onerror = fail;
      image.onload = () => {
        if (version !== uploadVersion.current) return;
        try {
          // Crop locally to a square and resize before saving in browser storage.
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 320;
          const side = Math.min(image.width, image.height);
          canvas.getContext('2d').drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 320, 320);
          const avatar = canvas.toDataURL('image/webp', 0.85);
          setDraft((current) => ({ ...current, avatar }));
          setAvatarBusy(false);
        } catch { fail(); }
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function removeAvatar() {
    uploadVersion.current += 1;
    setAvatarBusy(false);
    setAvatarError('');
    setFeedback(null);
    setDraft((current) => ({ ...current, avatar: '' }));
  }

  function saveProfile(event) {
    event.preventDefault();
    const username = draft.username.trim();
    if (username.length < 2 || username.length > 30) {
      setFeedback({ type: 'error', message: 'Enter a username with 2–30 characters, excluding spaces at the ends.' });
      return;
    }
    if (!isValidBirthday(draft.birthday)) {
      setFeedback({ type: 'error', message: 'Choose a valid birthday between 1 January 1900 and today.' });
      return;
    }
    const next = { ...draft, username };
    try {
      localStorage.setItem(profileStorageKey, JSON.stringify(next));
      setSavedProfile(next);
      setDraft({ ...next });
      setFeedback({ type: 'success', message: 'Your profile has been saved.' });
    } catch {
      setFeedback({ type: 'error', message: 'Your browser could not save this profile. Allow browser storage or try a smaller avatar.' });
    }
  }

  function discardChanges() {
    uploadVersion.current += 1;
    setAvatarBusy(false);
    setAvatarError('');
    setDraft({ ...savedProfile });
    setFeedback(null);
  }

  return (
    <div className="profile-page">
      <header className="profile-page-heading d-flex flex-wrap align-items-end justify-content-between gap-3">
        <div>
          <h1>My account<span className="heading-dot">.</span></h1>
        </div>
        <Link className="profile-back-link" to="/shoes">Continue browsing <span aria-hidden="true">↗</span></Link>
      </header>

      <div className="profile-layout">
        <aside className="profile-sidebar" aria-label="Profile summary">
          <div className="profile-summary card">
            <div className="profile-summary-decoration" aria-hidden="true">A GOOD<br />DAY STARTS<br />WITH YOU.</div>
            <div className="profile-avatar" aria-label={`${savedProfile.username}'s avatar`}>
              {savedProfile.avatar ? <img src={savedProfile.avatar} alt={`${savedProfile.username}'s avatar`} /> : <span aria-hidden="true">{initials(savedProfile.username)}</span>}
            </div>
            <h2>{savedProfile.username}</h2>
            <p>Personal profile</p>
            <div className="profile-summary-bottom"><span aria-hidden="true">✳</span> Make yourself at home.</div>
          </div>
        </aside>

        <div className="profile-main">
          <Link className="card profile-orders-link" to="/profile/orders" aria-labelledby="my-orders-link-title">
            <div className="profile-section-heading">
              <div><h2 id="my-orders-link-title">My orders</h2><p>View orders awaiting payment or delivery.</p></div>
            </div>
            <span className="profile-order-count">{orders.length} orders</span>
            <span className="profile-orders-arrow" aria-hidden="true">→</span>
          </Link>
          <section className="card profile-details-card" aria-labelledby="personal-details-title">
            <div className="profile-section-heading">
              <div><h2 id="personal-details-title">Personal details</h2><p>A few things that make this account yours.</p></div>
            </div>
            <form onSubmit={saveProfile}>
              <div className="profile-avatar-editor">
                <div className="profile-avatar avatar-preview">
                  {draft.avatar ? <img src={draft.avatar} alt="New avatar preview" /> : <span aria-hidden="true">{initials(draft.username)}</span>}
                </div>
                <div>
                  <div className="d-flex flex-wrap align-items-center gap-3">
                    <button className="btn avatar-upload-button" type="button" onClick={() => avatarInput.current.click()} disabled={avatarBusy}>Change avatar</button>
                    {draft.avatar && <button className="clear-filters" type="button" onClick={removeAvatar}>Remove avatar</button>}
                  </div>
                  <input ref={avatarInput} type="file" id="avatar-upload" className="visually-hidden" tabIndex={-1}
                    aria-label="Choose avatar image" accept="image/jpeg,image/png,image/webp" onChange={chooseAvatar} aria-describedby="avatar-help" />
                  <p id="avatar-help" className="avatar-help mb-0">JPG, PNG or WebP. Up to 2 MB. Cropped to a square.</p>
                  {avatarBusy && <p className="avatar-help mb-0" role="status">Preparing your image…</p>}
                  {avatarError && <p className="profile-field-error mb-0" role="alert">{avatarError}</p>}
                </div>
              </div>

              <div className="row g-3 profile-form-fields">
                <div className="col-12">
                  <label className="form-label" htmlFor="profile-username">Username <span aria-hidden="true">*</span></label>
                  <input id="profile-username" name="username" className="form-control" value={draft.username} onChange={updateField}
                    autoComplete="nickname" required minLength={2} maxLength={30} aria-describedby="username-help" />
                  <p id="username-help" className="profile-input-help">The name displayed on your profile. 2–30 characters.</p>
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label" htmlFor="profile-birthday">Birthday <span className="field-optional">(optional)</span></label>
                  <input id="profile-birthday" name="birthday" className="form-control" type="date" value={draft.birthday}
                    onChange={updateField} min="1900-01-01" max={localDateString()} autoComplete="bday" />
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label" htmlFor="profile-gender">Gender <span className="field-optional">(optional)</span></label>
                  <select id="profile-gender" name="gender" className="form-select" value={draft.gender} onChange={updateField}>
                    {genderOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
              </div>
              {feedback && <p className={`profile-feedback ${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}>{feedback.message}</p>}
              <div className="profile-form-footer d-flex flex-wrap align-items-center justify-content-between gap-3">
                {hasChanges && <p className="mb-0">You have unsaved changes.</p>}
                <div className="d-flex gap-2 ms-auto">
                  <button className="btn profile-discard-button" type="button" onClick={discardChanges} disabled={!hasChanges && !avatarBusy}>Discard</button>
                  <button className="btn hero-button" type="submit" disabled={!hasChanges || avatarBusy}>Save changes</button>
                </div>
              </div>
            </form>
          </section>

        </div>
      </div>
    </div>
  );
}

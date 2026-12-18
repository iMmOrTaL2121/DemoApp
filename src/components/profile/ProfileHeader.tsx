import type { UserProfile } from '../../types/user';

interface ProfileHeaderProps {
  user: UserProfile;
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <section className="profile-card" aria-label="User profile">
      <img src={user.avatarUrl} alt={`${user.name} avatar`} className="profile-avatar" />
      <div className="profile-info">
        <h2 className="profile-name">{user.name}</h2>
        <p className="profile-email">{user.email}</p>
        <span className="profile-badge">
          {user.authMode === 'demo' ? 'Demo Session' : 'Verified Account'}
        </span>
      </div>
    </section>
  );
}


type ProfileSummaryProps = {
  profilePhoto: string;
  profileName: string;
  onEditProfile: () => void;
};

export default function ProfileSummary({
  profilePhoto,
  profileName,
  onEditProfile,
}: ProfileSummaryProps) {
  return (
    <section
      style={{
        background: '#171e29',
        border: '1px solid #303b4b',
        borderRadius: '13px',
        padding: '18px',
        marginTop: '28px',
        marginBottom: '28px',
      }}
    >
      <h2 style={{ fontSize: '17px' }}>
        👤 Account Profile
      </h2>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '13px',
        }}
      >
        {profilePhoto ? (
          <img
            src={profilePhoto}
            alt="Profile"
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '50%',
              objectFit: 'cover',
            }}
          />
        ) : (
          <div
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '50%',
              background: '#303d32',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              fontSize: '28px',
            }}
          >
            👤
          </div>
        )}

        <div>
          <strong>{profileName}</strong>
          <p
            style={{
              color: '#929aaa',
              fontSize: '11px',
              margin: '5px 0',
            }}
          >
            NIYIGENA GLOBAL CO. LTD.
          </p>
        </div>
      </div>

      <button
        onClick={onEditProfile}
        style={{
          background: '#b7ff00',
          color: '#10150a',
          border: 'none',
          borderRadius: '7px',
          padding: '11px 16px',
          fontWeight: 'bold',
          marginTop: '14px',
          cursor: 'pointer',
        }}
      >
        EDIT PROFILE
      </button>
    </section>
  );
}

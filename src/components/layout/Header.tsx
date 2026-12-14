type HeaderProps = {
  profilePhoto: string;
  profileName: string;
  onProfileClick: () => void;
  onLogout: () => void;
};

export default function Header({
  profilePhoto,
  profileName,
  onProfileClick,
  onLogout
}: HeaderProps) {
  return (
    <>
      {/* COMPANY HEADER */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px',
        marginBottom: '22px'
      }}>
        <div>
          <img
            src="/niyigena-studio-logo.svg"
            alt="NIYIGENA STUDIO"
            style={{
              display: 'block',
              width: '220px',
              maxWidth: '100%',
              height: 'auto'
            }}
          />
          <p style={{
            margin: '5px 0 0',
            color: '#929aaa',
            fontSize: '10px',
            letterSpacing: '2px'
          }}>
            COMPANY LIMITED
          </p>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <span style={{
            background: '#171e29',
            color: '#b7ff00',
            padding: '9px 12px',
            borderRadius: '20px',
            fontSize: '11px'
          }}>
            EN / RW
          </span>

          <button
            onClick={onProfileClick}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#171e29',
              color: '#ffffff',
              border: '1px solid #303b4b',
              borderRadius: '25px',
              padding: '7px 12px',
              cursor: 'pointer'
            }}
          >
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt="Profile"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  objectFit: 'cover'
                }}
              />
            ) : (
              <span style={{fontSize: '23px'}}>👤</span>
            )}

            <span style={{fontSize: '12px'}}>
              {profileName}
            </span>
          </button>

          <button
            onClick={onLogout}
            style={{
              background: '#b7ff00',
              color: '#080b12',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 14px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Log Out
          </button>
        </div>
      </header>
    </>
  );
}

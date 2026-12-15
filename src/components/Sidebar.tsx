
type SidebarProps = {
  active: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
};

export default function Sidebar({
  active,
  onNavigate,
  onLogout,
}: SidebarProps) {
  const menus = [
    {
      label: 'MENU',
      items: [
        { id: 'home', icon: '🏠', name: 'Home' },
        { id: 'ad', icon: '⚡', name: '1-Click Ad Maker', badge: 'HOT' },
        { id: 'marketing', icon: '📢', name: 'Marketing Studio' },
        { id: 'film', icon: '🎬', name: 'Film Studio' },
        { id: 'vfx', icon: '✨', name: 'Visual Effects' },
        { id: 'templates', icon: '📐', name: 'Templates' },
      ],
    },
    {
      label: 'TOOLS',
      items: [
        { id: 'agent', icon: '🤖', name: 'AI Agent' },
        { id: 'chats', icon: '💬', name: 'AI Chats' },
        { id: 'assets', icon: '🗂️', name: 'Assets' },
        { id: 'brand', icon: '🎨', name: 'Brand Kit' },
        { id: 'voice', icon: '🎙️', name: 'Voice Studio' },
      ],
    },
    {
      label: 'MANAGE',
      items: [
        { id: 'projects', icon: '📁', name: 'Projects' },
        { id: 'library', icon: '📚', name: 'Library' },
        { id: 'team', icon: '👥', name: 'Team' },
        { id: 'favorites', icon: '⭐', name: 'Favorites' },
      ],
    },
  ];

  return (
    <aside className="sidebar">
      <div className="logo-row">
        <div className="logo-icon">N</div>
        <div className="logo-text">
          NIYIGENA <span>Studio</span>
        </div>
      </div>

      <button
        className="create-btn"
        onClick={() => onNavigate('ad')}
      >
        + CREATE
      </button>

      {menus.map((group) => (
        <div key={group.label}>
          <div className="menu-label">{group.label}</div>

          {group.items.map((item) => (
            <button
              key={item.id}
              className={`menu-item ${
                active === item.id ? 'active' : ''
              }`}
              onClick={() => onNavigate(item.id)}
            >
              <span className="icon">{item.icon}</span>
              {item.name}

              {'badge' in item && item.badge && (
                <span className="badge">{item.badge}</span>
              )}
            </button>
          ))}
        </div>
      ))}

      <div className="sidebar-bottom">
        <div className="credits-box">
          <div className="credits-top">
            <span>Credits</span>
            <b>Coming Soon</b>
          </div>

          <div className="credits-bar">
            <div className="credits-fill" />
          </div>

          <p>
            Creation plans and credits will be available soon.
          </p>
        </div>

        <div className="profile-row">
          <div className="avatar">N</div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700 }}>
              My Profile
            </div>
            <small>Studio Account</small>
          </div>
        </div>

        <button
          type="button"
          className="menu-item"
          onClick={onLogout}
          style={{ width: '100%', marginTop: '12px' }}
        >
          <span className="icon">🚪</span>
          Logout
        </button>
      </div>
    </aside>
  );
}

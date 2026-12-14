
export default function BusinessStudios() {
  return (
    <>
      {[
        {
          id: 'advertising',
          icon: '📢',
          title: 'Advertising Studio',
          subtitle: 'Create professional advertisements',
          services: [
            'Poster Maker',
            'Flyer Designer',
            'Video Ads',
            'Product Advertising',
            'Ad Copy Writer',
          ],
        },
        {
          id: 'branding',
          icon: '🎨',
          title: 'Branding Studio',
          subtitle: 'Build a recognizable business identity',
          services: [
            'Logo Maker',
            'Brand Identity',
            'Business Cards',
            'Brand Colors',
            'Brand Guidelines',
          ],
        },
        {
          id: 'marketing',
          icon: '📱',
          title: 'Social Marketing',
          subtitle: 'Grow your audience and business',
          services: [
            'Social Media Posts',
            'Content Planner',
            'Caption Writer',
            'Campaign Manager',
            'Marketing Analytics',
          ],
        },
        {
          id: 'inbox',
          icon: '💬',
          title: 'Customer Inbox',
          subtitle: 'Manage customer communication',
          services: [
            'All Messages',
            'Customers',
            'Conversations',
            'Customer Support',
          ],
        },
        {
          id: 'payments',
          icon: '💳',
          title: 'Payment Center',
          subtitle: 'Manage business payments',
          services: [
            'Payment Overview',
            'Transactions',
            'Payment Methods',
            'Invoices',
            'Payment History',
          ],
        },
      ].map((studio) => (
        <section
          id={studio.id}
          key={studio.id}
          style={{
            background: '#171e29',
            border: '1px solid #303b4b',
            borderRadius: '13px',
            padding: '17px',
            marginBottom: '15px',
          }}
        >
          <h2 style={{ fontSize: '17px', margin: '0 0 7px' }}>
            {studio.icon} {studio.title}
          </h2>

          <p
            style={{
              color: '#929aaa',
              fontSize: '11px',
              margin: '0 0 13px',
            }}
          >
            {studio.subtitle}
          </p>

          <details>
            <summary
              style={{
                background: '#26313c',
                color: '#b7ff00',
                padding: '12px',
                borderRadius: '7px',
                fontSize: '11px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              EXPLORE SERVICES ↓
            </summary>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
                gap: '9px',
                marginTop: '12px',
              }}
            >
              {studio.services.map((service) => (
                <div
                  key={service}
                  style={{
                    background: '#0d131d',
                    border: '1px solid #303b4b',
                    borderRadius: '8px',
                    padding: '12px',
                    fontSize: '11px',
                  }}
                >
                  {service}

                  <p
                    style={{
                      color: '#929aaa',
                      fontSize: '9px',
                      margin: '7px 0 0',
                    }}
                  >
                    COMING SOON
                  </p>
                </div>
              ))}
            </div>
          </details>
        </section>
      ))}
    </>
  );
}

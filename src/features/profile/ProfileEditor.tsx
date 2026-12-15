type ProfileEditorProps = {
  profileName: string;
  setProfileName: (name: string) => void;
  setProfilePhoto: (photo: string) => void;
  onClose: () => void;
};

export default function ProfileEditor({
  profileName,
  setProfileName,
  setProfilePhoto,
  onClose,
}: ProfileEditorProps) {
  return (
    <section style={{
      background: '#171e29',
      border: '1px solid #344153',
      borderRadius: '13px',
      padding: '18px',
      marginBottom: '22px'
    }}>
      <h3 style={{marginTop: 0}}>Edit Your Profile</h3>

      <label style={{
        display: 'block',
        color: '#b7ff00',
        fontSize: '12px',
        marginBottom: '7px'
      }}>
        Display Name
      </label>

      <input
        value={profileName}
        onChange={event => setProfileName(event.target.value)}
        placeholder="Enter your name"
        style={{
          width: '100%',
          padding: '12px',
          boxSizing: 'border-box',
          background: '#080b12',
          color: '#ffffff',
          border: '1px solid #394456',
          borderRadius: '7px',
          marginBottom: '14px'
        }}
      />

      <label style={{
        display: 'block',
        color: '#b7ff00',
        fontSize: '12px',
        marginBottom: '7px'
      }}>
        Profile Photo
      </label>

      <input
        type="file"
        accept="image/*"
        onChange={async event => {
          const file = event.target.files?.[0];
          if (!file) return;

          let objectUrl = '';

          try {
            const image = new Image();
            objectUrl = URL.createObjectURL(file);
            image.src = objectUrl;

            await new Promise<void>((resolve, reject) => {
              image.onload = () => resolve();
              image.onerror = () => reject(
                new Error('Image could not be loaded.')
              );
            });

            let width = image.naturalWidth;
            let height = image.naturalHeight;

            const scale = Math.min(
              1,
              600 / Math.max(width, height)
            );

            width = Math.round(width * scale);
            height = Math.round(height * scale);

            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            if (!context) {
              throw new Error('Image processing failed.');
            }

            let blob: Blob | null = null;

            while (width >= 200 && height >= 200) {
              canvas.width = width;
              canvas.height = height;

              context.drawImage(image, 0, 0, width, height);

              for (
                let quality = 0.85;
                quality >= 0.35;
                quality -= 0.1
              ) {
                blob = await new Promise<Blob | null>(resolve => {
                  canvas.toBlob(resolve, 'image/jpeg', quality);
                });

                if (blob && blob.size <= 200 * 1024) break;
              }

              if (blob && blob.size <= 200 * 1024) break;

              width = Math.round(width * 0.8);
              height = Math.round(height * 0.8);
            }

            if (!blob || blob.size > 200 * 1024) {
              throw new Error('Could not reduce this photo enough.');
            }

            const reader = new FileReader();

            reader.onload = () => {
              setProfilePhoto(String(reader.result || ''));
            };

            reader.onerror = () => {
              alert('Could not read this photo.');
            };

            reader.readAsDataURL(blob);

          } catch (error) {
            alert(
              error instanceof Error
                ? error.message
                : 'Could not process this photo.'
            );
          } finally {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
          }
        }}
        style={{color: '#ffffff', fontSize: '12px'}}
      />

      <button
        onClick={onClose}
        style={{
          display: 'block',
          marginTop: '15px',
          background: '#b7ff00',
          color: '#10150a',
          padding: '11px 18px',
          border: 'none',
          borderRadius: '7px',
          fontWeight: 'bold',
          cursor: 'pointer'
        }}
      >
        SAVE PROFILE
      </button>
    </section>
  );
}



import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, CSSProperties } from 'react';
import { getCurrentUser, supabase } from '../../lib/supabase';

type MediaType = 'image' | 'video' | 'audio' | 'document' | 'other';
type MediaFolder = {
  id: string;
  owner_id: string;
  name: string;
  folder_path: string;
  created_at: string;
};
type MediaAsset = {
  id: string;
  owner_id: string;
  bucket_id: string;
  object_path: string;
  original_name: string;
  display_name: string;
  mime_type: string | null;
  media_type: MediaType;
  size_bytes: number;
  folder_path: string;
  created_at: string;
  updated_at: string;
};

const BUCKET = 'personal-media';
const MAX_FILE_SIZE = 50 * 1024 * 1024;

function getMediaType(file: File): MediaType {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'audio';

  if (
    file.type === 'application/pdf' ||
    file.type.startsWith('text/') ||
    file.type.includes('document') ||
    file.type.includes('spreadsheet')
  ) {
    return 'document';
  }

  return 'other';
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const styles: Record<string, CSSProperties> = {
  page: {
    width: '100%',
    minHeight: '100%',
    padding: '24px',
    color: '#f5f5f5',
    background: '#101827',
    boxSizing: 'border-box',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '14px',
    marginBottom: '24px',
  },
  title: {
    margin: 0,
    fontSize: '26px',
    fontWeight: 800,
  },
  subtitle: {
    color: '#9ca3af',
    marginTop: '7px',
    fontSize: '14px',
  },
  button: {
    border: 0,
    borderRadius: '8px',
    padding: '11px 16px',
    background: '#b7ff00',
    color: '#101827',
    fontWeight: 800,
    cursor: 'pointer',
  },
  secondaryButton: {
    border: '1px solid #374151',
    borderRadius: '7px',
    padding: '8px 12px',
    background: '#1f2937',
    color: '#f5f5f5',
    cursor: 'pointer',
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '11px',
    border: '1px solid #374151',
    borderRadius: '8px',
    background: '#1f2937',
    color: '#fff',
    outline: 'none',
  },
  toolbar: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
    marginBottom: '20px',
  },
  folder: {
    border: '1px solid #374151',
    borderRadius: '9px',
    padding: '12px',
    background: '#172235',
    color: '#f5f5f5',
    cursor: 'pointer',
    textAlign: 'left',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
    gap: '14px',
  },
  card: {
    border: '1px solid #374151',
    borderRadius: '10px',
    padding: '14px',
    background: '#172235',
    minWidth: 0,
  },
  muted: {
    color: '#9ca3af',
    fontSize: '12px',
  },
  error: {
    color: '#fca5a5',
    background: '#451a1a',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '16px',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 1000,
    background: 'rgba(0,0,0,0.85)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  modal: {
    width: 'min(900px, 100%)',
    maxHeight: '90vh',
    overflow: 'auto',
    padding: '18px',
    borderRadius: '12px',
    background: '#172235',
  },
};

export default function PersonalMediaLibrary() {
  const [userId, setUserId] = useState<string | null>(null);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [folders, setFolders] = useState<MediaFolder[]>([]);
  const [currentFolder, setCurrentFolder] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);

  async function loadAssets(ownerId?: string) {
    const id = ownerId || userId;

    if (!id) return;

    setLoading(true);
    setError('');

    const { data, error: loadError } = await supabase
      .from('media_assets')
      .select('*')
      .eq('owner_id', id)
      .order('created_at', { ascending: false });

    if (loadError) {
      setError(`Could not load files: ${loadError.message}`);
      setLoading(false);
      return;
    }

    setAssets((data || []) as MediaAsset[]);
    setLoading(false);
  }
  async function loadFolders(ownerId?: string) {
    const id = ownerId || userId;

    if (!id) return;

    const { data, error: foldersError } = await supabase
      .from('media_folders')
      .select('*')
      .eq('owner_id', id)
      .order('created_at', { ascending: true });

    if (foldersError) {
      setError(`Could not load folders: ${foldersError.message}`);
      return;
    }

    setFolders((data || []) as MediaFolder[]);
  }
  useEffect(() => {
    let mounted = true;

    async function initialize() {
      const user = await getCurrentUser();

      if (!mounted) return;

      if (!user) {
        setError('Please sign in to access your personal library.');
        setLoading(false);
        return;
      }

          setUserId(user.id);

      const { data, error: loadError } = await supabase
        .from('media_assets')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (!mounted) return;

      if (loadError) {
        setError(`Could not load files: ${loadError.message}`);
      } else {
        setAssets((data || []) as MediaAsset[]);
      }

      await loadFolders(user.id);

      if (!mounted) return;

      setLoading(false);
    }

    initialize();

    return () => {
      mounted = false;
    };
  }, []);  

      const visibleFolders = useMemo(() => {
    const parentPath = currentFolder
      ? `${currentFolder}/`
      : '';

    return folders.filter((folder) => {
      const childPath = folder.folder_path.slice(parentPath.length);

      return (
        folder.folder_path.startsWith(parentPath) &&
        childPath.length > 0 &&
        !childPath.includes('/')
      );
    });
  }, [folders, currentFolder]);

  const visibleAssets = useMemo(() => {
    return assets.filter((asset) => {
      const sameFolder = asset.folder_path === currentFolder;
      const matchesSearch = asset.display_name
        .toLowerCase()
        .includes(search.toLowerCase());

      return sameFolder && matchesSearch;
    });
  }, [assets, currentFolder, search]);

  async function handleUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(event.target.files || []);

    if (!userId || files.length === 0) return;

    setError('');
    setMessage('');
    setUploading(true);

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name} exceeds the 50 MB file limit.`);
        continue;
      }

      const safeName = file.name
        .replace(/[^\w.\-() ]/g, '_')
        .replace(/\s+/g, '_');

      const objectPath = [
        userId,
        currentFolder,
        `${Date.now()}-${safeName}`,
      ]
        .filter(Boolean)
        .join('/');

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(objectPath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type || 'application/octet-stream',
        });

      if (uploadError) {
        setError(`Upload failed for ${file.name}: ${uploadError.message}`);
        continue;
      }

      const { error: insertError } = await supabase
        .from('media_assets')
        .insert({
          owner_id: userId,
          bucket_id: BUCKET,
          object_path: objectPath,
          original_name: file.name,
          display_name: file.name,
          mime_type: file.type || null,
          media_type: getMediaType(file),
          size_bytes: file.size,
          folder_path: currentFolder,
        });

      if (insertError) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove([objectPath]);

        setError(
          cleanupError
            ? `Metadata save failed and uploaded file cleanup also failed: ${insertError.message}`
            : `Could not save file information: ${insertError.message}`
        );
      }
    }

    event.target.value = '';
    setUploading(false);
    await loadAssets(userId);
    setMessage('Upload process finished.');
  }

  async function previewFile(asset: MediaAsset) {
    setError('');
    setPreviewUrl('');
    setPreviewAsset(asset);

    const { data, error: urlError } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(asset.object_path, 300);

    if (urlError || !data?.signedUrl) {
      setError(urlError?.message || 'Could not open this file.');
      setPreviewAsset(null);
      return;
    }

    setPreviewUrl(data.signedUrl);
  }

  async function renameFile(asset: MediaAsset) {
    const newName = window.prompt(
      'Enter the new file name:',
      asset.display_name
    );

    if (!newName || !newName.trim()) return;

    const { error: renameError } = await supabase
      .from('media_assets')
      .update({
        display_name: newName.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', asset.id)
      .eq('owner_id', userId);

    if (renameError) {
      setError(`Rename failed: ${renameError.message}`);
      return;
    }

    await loadAssets();
  }

  async function deleteFile(asset: MediaAsset) {
    const confirmed = window.confirm(
      `Delete "${asset.display_name}" permanently?`
    );

    if (!confirmed) return;

    setError('');

    const { error: storageError } = await supabase.storage
      .from(BUCKET)
      .remove([asset.object_path]);

    if (storageError) {
      setError(`Storage deletion failed: ${storageError.message}`);
      return;
    }

    const { error: databaseError } = await supabase
      .from('media_assets')
      .delete()
      .eq('id', asset.id)
      .eq('owner_id', userId);

    if (databaseError) {
      setError(
        `The file object was deleted, but its library record could not be removed: ${databaseError.message}`
      );
      await loadAssets();
      return;
    }

    await loadAssets();
    setMessage('File deleted.');
  }

  function openFolder(folder: string) {
    setCurrentFolder(folder);
    setSearch('');
  }

  async function createFolder() {
  if (!userId) {
    setError('Please sign in to create a folder.');
    return;
  }

  const name = window.prompt('Enter folder name:');

  if (!name || !name.trim()) return;

  const cleanName = name
    .trim()
    .replace(/[\/\\]/g, '')
    .replace(/\s+/g, '_');

  if (!cleanName) return;

  const folderPath = currentFolder
    ? `${currentFolder}/${cleanName}`
    : cleanName;

  if (folders.some((folder) => folder.folder_path === folderPath)) {
    setError('A folder with this name already exists.');
    return;
  }

  setError('');
  setMessage('');

  const { data, error: insertError } = await supabase
    .from('media_folders')
    .insert({
      owner_id: userId,
      name: cleanName,
      folder_path: folderPath,
    })
    .select('*')
    .single();

  if (insertError) {
    setError(`Could not create folder: ${insertError.message}`);
    return;
  }

  setFolders((current) => [...current, data as MediaFolder]);
  setCurrentFolder(folderPath);
  setSearch('');
  setMessage('Folder created successfully.');
  }
  return (
    <section style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Personal Media Library</h1>
          <div style={styles.subtitle}>
            Your private space for images, videos, audio and documents.
          </div>
        </div>

        <label style={styles.button}>
          {uploading ? 'Uploading...' : '+ Upload Files'}
          <input
            type="file"
            multiple
            disabled={uploading || !userId}
            onChange={handleUpload}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {message && (
        <p style={{ color: '#b7ff00', fontSize: '13px' }}>
          {message}
        </p>
      )}

      <div style={styles.toolbar}>
        <input
          style={{ ...styles.input, flex: '1 1 220px' }}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search files..."
        />

        <button
          type="button"
          style={styles.secondaryButton}
          onClick={createFolder}
        >
          + New Folder
        </button>

        <button
          type="button"
          style={styles.secondaryButton}
          onClick={() => openFolder('')}
        >
          All Files
        </button>
      </div>

      <div style={{ marginBottom: '18px', fontSize: '13px', color: '#9ca3af' }}>
        Current folder: {currentFolder || 'Root'}
      </div>

      {visibleFolders.length > 0 && (
  <section style={{ marginBottom: '25px' }}>
    <h3>Folders</h3>

    <div style={styles.grid}>
      {visibleFolders.map((folder) => (
        <button
          type="button"
          key={folder.id}
          style={styles.folder}
          onClick={() => openFolder(folder.folder_path)}
        >
          📁 {folder.name}
        </button>
      ))}
    </div>
  </section>
)}

      <section>
        <h3>Your Files ({visibleAssets.length})</h3>

        {loading ? (
          <p style={styles.muted}>Loading your library...</p>
        ) : visibleAssets.length === 0 ? (
          <p style={styles.muted}>
            No files in this folder yet. Upload a file to get started.
          </p>
        ) : (
          <div style={styles.grid}>
            {visibleAssets.map((asset) => (
              <article key={asset.id} style={styles.card}>
                <div style={{ fontSize: '28px', marginBottom: '10px' }}>
                  {asset.media_type === 'image'
                    ? '🖼️'
                    : asset.media_type === 'video'
                    ? '🎬'
                    : asset.media_type === 'audio'
                    ? '🎵'
                    : asset.media_type === 'document'
                    ? '📄'
                    : '📦'}
                </div>

                <div
                  style={{
                    fontWeight: 700,
                    overflowWrap: 'anywhere',
                    marginBottom: '7px',
                  }}
                >
                  {asset.display_name}
                </div>

                <div style={styles.muted}>
                  {asset.media_type} · {formatSize(asset.size_bytes)}
                </div>

                <div style={{ display: 'flex', gap: '7px', marginTop: '14px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    style={styles.secondaryButton}
                    onClick={() => previewFile(asset)}
                  >
                    Preview
                  </button>

                  <button
                    type="button"
                    style={styles.secondaryButton}
                    onClick={() => renameFile(asset)}
                  >
                    Rename
                  </button>

                  <button
                    type="button"
                    style={{
                      ...styles.secondaryButton,
                      color: '#fca5a5',
                    }}
                    onClick={() => deleteFile(asset)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {previewAsset && (
        <div
          style={styles.overlay}
          onClick={() => {
            setPreviewAsset(null);
            setPreviewUrl('');
          }}
        >
          <div
            style={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.header}>
              <strong>{previewAsset.display_name}</strong>

              <button
                type="button"
                style={styles.secondaryButton}
                onClick={() => {
                  setPreviewAsset(null);
                  setPreviewUrl('');
                }}
              >
                Close
              </button>
            </div>

            {!previewUrl ? (
              <p style={styles.muted}>Preparing preview...</p>
            ) : previewAsset.media_type === 'image' ? (
              <img
                src={previewUrl}
                alt={previewAsset.display_name}
                style={{ maxWidth: '100%', maxHeight: '70vh' }}
              />
            ) : previewAsset.media_type === 'video' ? (
              <video
                src={previewUrl}
                controls
                style={{ width: '100%', maxHeight: '70vh' }}
              />
            ) : previewAsset.media_type === 'audio' ? (
              <audio src={previewUrl} controls style={{ width: '100%' }} />
            ) : (
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: '#b7ff00' }}
              >
                Open or download document
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
}




import React, { useEffect, useState } from 'react';

type Character = {
  id: number;
    name: string;
      description: string;
        photo: string;
        };

        type Scene = {
          id: number;
            name: string;
              description: string;
                characters: number[];
                };

                type ProjectData = {
                  project: string;
                    story: string;
                      mainCharacter: string;
                        style: string;
                          characters: Character[];
                            scenes: Scene[];
                            };

                            type Tab = 'home' | 'project' | 'characters' | 'scenes' | 'prompt';

                            const STORAGE_KEY = 'niyigena-studio-project';

                            const initialData: ProjectData = {
                              project: 'Niyigena Studio Project',
                                story: '',
                                  mainCharacter: '',
                                    style: 'Hollywood Cinematic Realism',
                                      characters: [],
                                        scenes: [],
                                        };

                                        const styles: Record<string, React.CSSProperties> = {
                                          page: {
                                              minHeight: '100vh',
                                                  background: '#10111a',
                                                      color: '#ffffff',
                                                          fontFamily: 'Arial, sans-serif',
                                                              padding: '18px',
                                                                  boxSizing: 'border-box',
                                                                    },
                                                                      header: {
                                                                          background: '#202231',
                                                                              padding: '20px',
                                                                                  borderRadius: '14px',
                                                                                      marginBottom: '20px',
                                                                                        },
                                                                                          heading: {
                                                                                              color: '#ffffff',
                                                                                                  marginTop: '0',
                                                                                                    },
                                                                                                      section: {
                                                                                                          background: '#202231',
                                                                                                              padding: '18px',
                                                                                                                  borderRadius: '14px',
                                                                                                                      marginBottom: '18px',
                                                                                                                        },
                                                                                                                          card: {
                                                                                                                              background: '#292d40',
                                                                                                                                  padding: '15px',
                                                                                                                                      borderRadius: '12px',
                                                                                                                                          marginTop: '15px',
                                                                                                                                            },
                                                                                                                                              label: {
                                                                                                                                                  display: 'block',
                                                                                                                                                      marginTop: '12px',
                                                                                                                                                          marginBottom: '7px',
                                                                                                                                                              color: '#c5c8d8',
                                                                                                                                                                },
                                                                                                                                                                  input: {
                                                                                                                                                                      width: '100%',
                                                                                                                                                                          padding: '12px',
                                                                                                                                                                              borderRadius: '8px',
                                                                                                                                                                                  border: '1px solid #555b75',
                                                                                                                                                                                      background: '#171925',
                                                                                                                                                                                          color: '#ffffff',
                                                                                                                                                                                              boxSizing: 'border-box',
                                                                                                                                                                                                  marginBottom: '10px',
                                                                                                                                                                                                    },
                                                                                                                                                                                                      button: {
                                                                                                                                                                                                          background: '#6655e8',
                                                                                                                                                                                                              color: '#ffffff',
                                                                                                                                                                                                                  border: 'none',
                                                                                                                                                                                                                      padding: '12px 16px',
                                                                                                                                                                                                                          borderRadius: '8px',
                                                                                                                                                                                                                              cursor: 'pointer',
                                                                                                                                                                                                                                  margin: '5px',
                                                                                                                                                                                                                                    },
                                                                                                                                                                                                                                      secondary: {
                                                                                                                                                                                                                                          background: '#41465c',
                                                                                                                                                                                                                                              color: '#ffffff',
                                                                                                                                                                                                                                                  border: 'none',
                                                                                                                                                                                                                                                      padding: '10px 14px',
                                                                                                                                                                                                                                                          borderRadius: '8px',
                                                                                                                                                                                                                                                              cursor: 'pointer',
                                                                                                                                                                                                                                                                  margin: '5px',
                                                                                                                                                                                                                                                                    },
                                                                                                                                                                                                                                                                      danger: {
                                                                                                                                                                                                                                                                          background: '#a9364d',
                                                                                                                                                                                                                                                                              color: '#ffffff',
                                                                                                                                                                                                                                                                                  border: 'none',
                                                                                                                                                                                                                                                                                      padding: '10px 14px',
                                                                                                                                                                                                                                                                                          borderRadius: '8px',
                                                                                                                                                                                                                                                                                              cursor: 'pointer',
                                                                                                                                                                                                                                                                                                  margin: '5px',
                                                                                                                                                                                                                                                                                                    },
                                                                                                                                                                                                                                                                                                      nav: {
                                                                                                                                                                                                                                                                                                          display: 'flex',
                                                                                                                                                                                                                                                                                                              flexWrap: 'wrap',
                                                                                                                                                                                                                                                                                                                  gap: '7px',
                                                                                                                                                                                                                                                                                                                      marginBottom: '18px',
                                                                                                                                                                                                                                                                                                                        },
                                                                                                                                                                                                                                                                                                                          photo: {
                                                                                                                                                                                                                                                                                                                              width: '110px',
                                                                                                                                                                                                                                                                                                                                  height: '110px',
                                                                                                                                                                                                                                                                                                                                      objectFit: 'cover',
                                                                                                                                                                                                                                                                                                                                          borderRadius: '10px',
                                                                                                                                                                                                                                                                                                                                              marginTop: '10px',
                                                                                                                                                                                                                                                                                                                                                },
                                                                                                                                                                                                                                                                                                                                                  prompt: {
                                                                                                                                                                                                                                                                                                                                                      whiteSpace: 'pre-wrap',
                                                                                                                                                                                                                                                                                                                                                          overflowWrap: 'anywhere',
                                                                                                                                                                                                                                                                                                                                                              background: '#171925',
                                                                                                                                                                                                                                                                                                                                                                  padding: '15px',
                                                                                                                                                                                                                                                                                                                                                                      borderRadius: '10px',
                                                                                                                                                                                                                                                                                                                                                                          lineHeight: '1.6',
                                                                                                                                                                                                                                                                                                                                                                            },
                                                                                                                                                                                                                                                                                                                                                                            };
 
  
    
      
        
      
                                                                                                                                                                                                                                                                                                                                                                            export default function App() {
                                                                                                                                                                                                                                                                                                                                                                              const [data, setData] = useState<ProjectData>(() => {
                                                                                                                                                                                                                                                                                                                                                                                  try {
                                                                                                                                                                                                                                                                                                                                                                                        const saved = localStorage.getItem(STORAGE_KEY);
                                                                                                                                                                                                                                                                                                                                                                                              return saved ? { ...initialData, ...JSON.parse(saved) } : initialData;
                                                                                                                                                                                                                                                                                                                                                                                                  } catch {
                                                                                                                                                                                                                                                                                                                                                                                                        return initialData;
                                                                                                                                                                                                                                                                                                                                                                                                            }
                                                                                                                                                                                                                                                                                                                                                                                                              });

                                                                                                                                                                                                                                                                                                                                                                                                                const [activeTab, setActiveTab] = useState<Tab>('home');
                                                                                                                                                                                                                                                                                                                                                                                                                  const [generatedPrompt, setGeneratedPrompt] = useState('');
                                                                                                                                                                                                                                                                                                                                                                                                                    const [savedMessage, setSavedMessage] = useState('');
                                                                                                                                                                                                                                                                                                                                                                                          
                                                                                                                                                                                                                                                                                                                                                                                                                      useEffect(() => {
                                                                                                                                                                                                                                                                                                                                                                                                                          try {
                                                                                                                                                                                                                                                                                                                                                                                                                                localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
                                                                                                                                                                                                                                                                                                                                                                                                                                    } catch {
                                                                                                                                                                                                                                                                                                                                                                                                                                          setSavedMessage('Storage is full. Try smaller photos.');
                                                                                                                                                                                                                                                                                                                                                                                                                                              }
                                                                                                                                                                                                                                                                                                                                                                                                                                                }, [data]);

                                                                                                                                                                                                                                                                                                                                                                                                                                                  function updateField(
                                                                                                                                                                                                                                                                                                                                                                                                                                                      field: 'project' | 'story' | 'mainCharacter' | 'style',
                                                                                                                                                                                                                                                                                                                                                                                                                                                          value: string
                                                                                                                                                                                                                                                                                                                                                                                                                                                            ) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                setData(old => ({
                                                                                                                                                                                                                                                                                                                                                                                                                                                                      ...old,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                            [field]: value,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                }));
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    function addCharacter() {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        const newCharacter: Character = {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              id: Date.now(),
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    name: '',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          description: '',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                photo: '',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    };

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        setData(old => ({
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              ...old,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    characters: [...old.characters, newCharacter],
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        }));
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            function updateCharacter(
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                id: number,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    field: 'name' | 'description' | 'photo',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        value: string
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          ) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              setData(old => ({
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    ...old,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          characters: old.characters.map(character =>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  character.id === id
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            ? { ...character, [field]: value }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      : character
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            ),
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                }));
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    function deleteCharacter(id: number) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        setData(old => ({
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              ...old,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    characters: old.characters.filter(character =>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            character.id !== id
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  ),
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        scenes: old.scenes.map(scene => ({
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                ...scene,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        characters: scene.characters.filter(
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  characterId => characterId !== id
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          ),
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                })),
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    }));
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        function uploadCharacterPhoto(
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            id: number,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                file: File | undefined
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  ) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      if (!file) return;

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          if (!file.type.startsWith('image/')) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                alert('Please select an image file.');
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      return;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              const reader = new FileReader();

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  reader.onload = () => {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        updateCharacter(id, 'photo', String(reader.result || ''));
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            };

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                reader.onerror = () => {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      alert('Could not read this photo.');
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          };

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              reader.readAsDataURL(file);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  function addScene() {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      const newScene: Scene = {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            id: Date.now(),
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  name: `Scene ${data.scenes.length + 1}`,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        description: '',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              characters: [],
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  };

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      setData(old => ({
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            ...old,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  scenes: [...old.scenes, newScene],
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      }));
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          function updateScene(
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              id: number,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  field: 'name' | 'description',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      value: string
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        ) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            setData(old => ({
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  ...old,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        scenes: old.scenes.map(scene =>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                scene.id === id
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          ? { ...scene, [field]: value }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    : scene
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          ),
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              }));
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  function deleteScene(id: number) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      setData(old => ({
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            ...old,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  scenes: old.scenes.filter(scene => scene.id !== id),
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      }));
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          function toggleSceneCharacter(
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              sceneId: number,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  characterId: number
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    ) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        setData(old => ({
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              ...old,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    scenes: old.scenes.map(scene => {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            if (scene.id !== sceneId) return scene;

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    const exists = scene.characters.includes(characterId);

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            return {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      ...scene,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                characters: exists
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            ? scene.characters.filter(id => id !== characterId)
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        : [...scene.characters, characterId],
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                };
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      }),
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          }));
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
function makePrompt() {
  const firstScene = data.scenes[0];

  const sceneCharacters = firstScene
    ? data.characters
        .filter(character =>
          firstScene.characters.includes(character.id)
        )
        .map(character => character.name)
        .filter(Boolean)
        .join(', ')
    : data.mainCharacter;

  const prompt = `
Create a 5-second vertical cinematic film shot.
Project: ${data.project}.
Character: ${data.mainCharacter}.
Story: ${data.story}.
Visual style: ${data.style}.
Scene: ${firstScene?.name || 'The Return'}.
Description: ${firstScene?.description || data.story}.
Characters in scene: ${sceneCharacters || data.mainCharacter}.
Use realistic lighting, professional camera movement,
natural environments and cinematic realism.
Maintain consistent character appearance.
  `.replace(/\s+/g, ' ').trim().slice(0, 1000);

  setGeneratedPrompt(prompt);
  setActiveTab('prompt');
}
  
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                async function copyPrompt() {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    if (!generatedPrompt) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          alert('Generate a prompt first.');
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                return;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        try {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              await navigator.clipboard.writeText(generatedPrompt);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    alert('Prompt copied successfully!');
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        } catch {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              alert('Copy failed. Please select and copy the prompt manually.');
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    }

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      function saveProject() {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          try {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      setSavedMessage('Project saved successfully!');
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            alert('Project saved successfully!');
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                } catch {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      setSavedMessage('Storage is full. Try smaller photos.');
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            alert('Storage is full. Try smaller photos.');
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                }
                                                                                                                                                                                                                                                                                                                                                                                                 
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       }
                                                                                                                                                                                                                                                                                                                                                                                             
async function generateVideo() {
  if (!generatedPrompt) {
    alert('Generate an AI prompt first.');
    return;
  }

  try {
    setSavedMessage('Sending prompt to Runway...');

    const response = await fetch('/api/generate-video', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        promptText: generatedPrompt,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Runway request failed.');
    }

    alert(
      'Runway accepted the request. Task ID: ' + result.id
    );

  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Something went wrong.';

    alert('Video generation error: ' + message);
  }
} 
const [videoUrl, setVideoUrl] = useState('');

async function checkExistingVideo() {
  const taskId = '00106cd3-045b-4fb6-a9ca-26c0a332af1a';

  try {
    setSavedMessage('Checking video...');

    const response = await fetch(
      `/api/generate-video?taskId=${taskId}`
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Video check failed.');
    }

    if (result.status === 'SUCCEEDED' && result.output?.[0]) {
      setVideoUrl(result.output[0]);
      setSavedMessage('Video is ready!');
    } else {
      setSavedMessage(`Video status: ${result.status}`);
    }

  } catch (error) {
    setSavedMessage(
      error instanceof Error
        ? error.message
        : 'Something went wrong.'
    );
  }
}
  


    

    
      
    

    

    
      
    

    

    

  
    
      
      
      
    
  



  

  
    

  
    
    

    

    
      
    

    

    

  
  
      
      
        
  
  


 
                                                                                                                                                                                                                                                                                                                                                                              return (
                                                                                                                                                                                                                                                                                                                                                                                                  <main style={styles.page}>

{activeTab === 'home' && (
  <div style={{
    minHeight: '100vh',
    background: '#090b10',
    color: '#ffffff',
    fontFamily: 'Arial, sans-serif',
    padding: '18px',
    boxSizing: 'border-box'
  }}>

    {/* TOP BAR */}
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '14px',
      marginBottom: '25px'
    }}>
      <div>
        <h2 style={{
          margin: 0,
          color: '#ffffff',
          letterSpacing: '2px',
          fontSize: '22px'
        }}>
          NIYIGENA <span style={{color: '#d6b56d'}}>GLOBAL</span>
        </h2>
        <p style={{
          margin: '5px 0 0',
          color: '#9299a8',
          fontSize: '12px'
        }}>
          Entertainment • Creativity • Business
        </p>
      </div>

      <div style={{
        display: 'flex',
        gap: '10px',
        alignItems: 'center'
      }}>
        <span style={{
          background: '#1b202b',
          padding: '9px 12px',
          borderRadius: '20px',
          color: '#d6b56d',
          fontSize: '12px'
        }}>
          EN / RW
        </span>
        <span style={{
          background: '#1b202b',
          padding: '9px 12px',
          borderRadius: '50%',
          fontSize: '18px'
        }}>
          👤
        </span>
      </div>
    </div>

    {/* HERO BANNER */}
    <section style={{
      minHeight: '330px',
      borderRadius: '18px',
      padding: '28px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-end',
      background:
        'linear-gradient(90deg, rgba(5,7,12,0.98), rgba(5,7,12,0.65), rgba(5,7,12,0.15)), linear-gradient(135deg, #27334c, #151827 55%, #59412e)',
      border: '1px solid #292d3a',
      marginBottom: '30px'
    }}>
      <span style={{
        color: '#d6b56d',
        fontSize: '12px',
        letterSpacing: '3px',
        fontWeight: 'bold'
      }}>
        WELCOME TO NIYIGENA GLOBAL
      </span>

      <h1 style={{
        fontSize: 'clamp(30px, 6vw, 48px)',
        maxWidth: '600px',
        margin: '12px 0',
        lineHeight: 1.1
      }}>
        Discover. Create. Experience.
      </h1>

      <p style={{
        color: '#d0d3dc',
        maxWidth: '460px',
        lineHeight: 1.6,
        fontSize: '14px'
      }}>
        Your destination for cinema, AI creativity and digital business.
        Explore new stories and bring your ideas to life.
      </p>

      <button
        onClick={() => setActiveTab('project')}
        style={{
          background: '#d6b56d',
          color: '#111111',
          border: 'none',
          borderRadius: '8px',
          padding: '13px 22px',
          fontWeight: 'bold',
          width: 'fit-content',
          cursor: 'pointer',
          marginTop: '12px'
        }}
      >
        ENTER CREATIVE STUDIO →
      </button>
    </section>

    {/* NAVIGATION CATEGORIES */}
    <div style={{
      display: 'flex',
      gap: '10px',
      overflowX: 'auto',
      paddingBottom: '12px',
      marginBottom: '28px'
    }}>
      {['Discover', 'Cinema', 'Creative Studio', 'Business'].map(item => (
        <span key={item} style={{
          background: '#1a1e28',
          border: '1px solid #303542',
          color: '#e7e8ed',
          padding: '10px 17px',
          borderRadius: '22px',
          whiteSpace: 'nowrap',
          fontSize: '13px'
        }}>
          {item}
        </span>
      ))}
    </div>

    {/* CINEMA */}
    <section style={{marginBottom: '32px'}}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '15px'
      }}>
        <h2 style={{fontSize: '21px', margin: 0}}>
          🎬 Cinema
        </h2>
        <span style={{
          color: '#d6b56d',
          fontSize: '12px'
        }}>
          COMING SOON
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
        gap: '13px'
      }}>
        {[
          {name: 'Featured Movies', art: '🎞️', bg: '#29364a'},
          {name: 'TV Series', art: '📺', bg: '#403047'},
          {name: 'Documentaries', art: '🌍', bg: '#30443d'},
          {name: 'African Stories', art: '🎭', bg: '#55402d'}
        ].map(item => (
          <div key={item.name} style={{
            background: item.bg,
            minHeight: '135px',
            borderRadius: '12px',
            padding: '15px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            border: '1px solid #454958'
          }}>
            <span style={{fontSize: '35px'}}>{item.art}</span>
            <strong style={{fontSize: '13px'}}>{item.name}</strong>
          </div>
        ))}
      </div>
      <p style={{
        color: '#89909d',
        fontSize: '12px',
        lineHeight: 1.5
      }}>
        A cinema destination for movies, series and original African stories.
      </p>
    </section>

    {/* CREATIVE STUDIO */}
    <section style={{marginBottom: '32px'}}>
      <h2 style={{fontSize: '21px', marginBottom: '15px'}}>
        ✨ Creative Studio
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
        gap: '13px'
      }}>
        {[
          {name: 'Project Studio', icon: '🎬', tab: 'project'},
          {name: 'Characters', icon: '👤', tab: 'characters'},
          {name: 'Scene Studio', icon: '🎥', tab: 'scenes'},
          {name: 'AI Film Studio', icon: '✨', tab: 'prompt'}
        ].map(item => (
          <button
            key={item.name}
            onClick={() => setActiveTab(item.tab as Tab)}
            style={{
              background: '#171b25',
              border: '1px solid #303746',
              color: '#ffffff',
              borderRadius: '12px',
              padding: '20px 13px',
              textAlign: 'left',
              cursor: 'pointer'
            }}
          >
            <div style={{fontSize: '28px', marginBottom: '13px'}}>
              {item.icon}
            </div>
            <strong style={{fontSize: '14px'}}>
              {item.name}
            </strong>
            <p style={{
              color: '#9299a8',
              fontSize: '11px',
              marginBottom: 0
            }}>
              Open workspace →
            </p>
          </button>
        ))}
      </div>
    </section>

    {/* CONTINUE PROJECT */}
    <section style={{
      background: 'linear-gradient(120deg, #252c3b, #171b26)',
      border: '1px solid #343c4c',
      borderRadius: '14px',
      padding: '20px',
      marginBottom: '32px'
    }}>
      <span style={{
        color: '#d6b56d',
        fontSize: '11px',
        letterSpacing: '2px'
      }}>
        YOUR WORKSPACE
      </span>

      <h2 style={{margin: '10px 0'}}>
        Continue Your Project
      </h2>

      <p style={{
        color: '#b0b5c0',
        fontSize: '13px'
      }}>
        {data.project || 'Your film project'}
      </p>

      <p style={{
        color: '#9299a8',
        fontSize: '12px'
      }}>
        {data.characters.length} Characters • {data.scenes.length} Scenes
      </p>

      <button
        onClick={() => setActiveTab('project')}
        style={{
          background: '#d6b56d',
          color: '#111111',
          padding: '12px 18px',
          border: 'none',
          borderRadius: '7px',
          fontWeight: 'bold',
          cursor: 'pointer'
        }}
      >
        Continue Project →
      </button>
    </section>

    {/* BUSINESS SERVICES */}
    <section style={{marginBottom: '35px'}}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h2 style={{fontSize: '21px'}}>
          💼 Business Services
        </h2>
        <span style={{
          color: '#d6b56d',
          fontSize: '11px'
        }}>
          COMING SOON
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '12px'
      }}>
        {[
          ['📢', 'Advertising Studio'],
          ['📱', 'Social Media Marketing'],
          ['🎨', 'Business Branding'],
          ['💬', 'Customer Messages'],
          ['💳', 'Payment Center']
        ].map(([icon, name]) => (
          <div key={name} style={{
            background: '#171b25',
            border: '1px solid #303746',
            borderRadius: '11px',
            padding: '17px 12px'
          }}>
            <div style={{fontSize: '25px', marginBottom: '10px'}}>
              {icon}
            </div>
            <strong style={{fontSize: '12px'}}>{name}</strong>
          </div>
        ))}
      </div>
    </section>

    {/* FOOTER */}
    <footer style={{
      borderTop: '1px solid #292e39',
      paddingTop: '20px',
      textAlign: 'center',
      color: '#858c9a',
      fontSize: '12px'
    }}>
      <h3 style={{
        color: '#d6b56d',
        letterSpacing: '2px'
      }}>
        NIYIGENA GLOBAL
      </h3>
      <p>One Platform. Endless Possibilities.</p>
      <p>© 2026 NIYIGENA GLOBAL. All rights reserved.</p>
    </footer>

  </div>
)}

{activeTab !== 'home' && (
  <>

                                                                                                                                                                                                                                                                                                                                                                                                     <header style={styles.header}>
                                                                                                                                                                                                                                                                                                                                                                                                            <h1>NIYIGENA STUDIO</h1>
                                                                                                                                                                                                                                                                                                                                                                                                                  <p>AI Filmmaking Workspace</p>
                                                                                                                                                                                                                                                                                                                                                                                                                        <p>{data.project}</p>
                                                                                                                                                                                                                                                                                                                                                                                                                              <button style={styles.button} onClick={saveProject}>
                                                                                                                                                                                                                                                                                                                                                                                                                                      Save Project
                                                                                                                                                                                                                                                                                                                                                                                                                                            </button>
                                                                                                                                                                                                                                                                                                                                                                                                                                                  {savedMessage && <p>{savedMessage}</p>}
                                                                                                                                                                                                                                                                                                                                                                                                                                                      </header>

                                                                                                                                                                                                                                                                                                                                                                                                                                                          <nav style={styles.nav}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                <button
                                                                                                                                                                                                                                                                                                                                                                                                                                                                        style={styles.secondary}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                onClick={() => setActiveTab('project')}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        Project
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              </button>

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    <button
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            style={styles.secondary}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    onClick={() => setActiveTab('characters')}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            Characters
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  </button>

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        <button
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                style={styles.secondary}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        onClick={() => setActiveTab('scenes')}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                Scenes
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      </button>

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            <button
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    style={styles.secondary}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            onClick={() => setActiveTab('prompt')}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    AI Studio
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          </button>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              </nav>

{activeTab === 'project' && (
  <section style={{
    background: '#0b0d14',
    color: '#f5f2e9',
    padding: '22px',
    borderRadius: '20px',
    border: '1px solid #292b35',
    fontFamily: 'Arial, sans-serif'
  }}>

    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '25px'
    }}>
      <div>
        <p style={{
          color: '#c5a45b',
          letterSpacing: '3px',
          fontSize: '11px',
          fontWeight: 'bold'
        }}>
          NIYIGENA STUDIO
        </p>
        <h2 style={{
          fontSize: '27px',
          margin: '5px 0'
        }}>
          Project Studio
        </h2>
        <p style={{ color: '#9295a3', fontSize: '13px' }}>
          Your creative film production workspace
        </p>
      </div>

      <div style={{
        background: '#242333',
        color: '#e5c477',
        padding: '10px 15px',
        borderRadius: '12px',
        fontSize: '12px'
      }}>
        🎬 FILM PROJECT
      </div>
    </div>

    <div style={{
      background: 'linear-gradient(135deg, #29263a, #171923)',
      border: '1px solid #51432c',
      borderRadius: '17px',
      padding: '20px',
      marginBottom: '20px'
    }}>
      <p style={{
        color: '#d7b76b',
        fontSize: '11px',
        letterSpacing: '2px',
        margin: '0 0 10px'
      }}>
        YOUR PRODUCTION
      </p>

      <h2 style={{
        fontSize: '23px',
        margin: '0 0 8px'
      }}>
        {data.project || 'Untitled Project'}
      </h2>

      <p style={{
        color: '#b5b3c1',
        fontSize: '13px',
        margin: 0
      }}>
        Build your story. Create your world. Make cinema.
      </p>
    </div>

    <div style={{
      background: '#151823',
      border: '1px solid #2c3040',
      borderRadius: '15px',
      padding: '18px',
      marginBottom: '16px'
    }}>
      <h3 style={{ color: '#e5c477', marginTop: 0 }}>
        01 — Project Information
      </h3>

      <label style={styles.label}>Project Name</label>
      <input
        style={styles.input}
        value={data.project}
        onChange={e => updateField('project', e.target.value)}
        placeholder="Enter your film title"
      />

      <label style={styles.label}>Main Character</label>
      <input
        style={styles.input}
        value={data.mainCharacter}
        onChange={e => updateField('mainCharacter', e.target.value)}
        placeholder="Enter main character name"
      />
    </div>

    <div style={{
      background: '#151823',
      border: '1px solid #2c3040',
      borderRadius: '15px',
      padding: '18px',
      marginBottom: '16px'
    }}>
      <h3 style={{ color: '#e5c477', marginTop: 0 }}>
        02 — Story Development
      </h3>

      <p style={{
        color: '#9295a3',
        fontSize: '13px',
        lineHeight: 1.6
      }}>
        Write your film story, describe the events, characters and the world of your production.
      </p>

      <label style={styles.label}>Film Story</label>
      <textarea
        style={{
          ...styles.input,
          minHeight: '190px',
          lineHeight: 1.7,
          resize: 'vertical'
        }}
        value={data.story}
        onChange={e => updateField('story', e.target.value)}
        placeholder="Start writing your cinematic story here..."
        rows={8}
      />
    </div>

    <div style={{
      background: '#151823',
      border: '1px solid #2c3040',
      borderRadius: '15px',
      padding: '18px',
      marginBottom: '20px'
    }}>
      <h3 style={{ color: '#e5c477', marginTop: 0 }}>
        03 — Cinematic Visual Style
      </h3>

      <p style={{
        color: '#9295a3',
        fontSize: '13px'
      }}>
        Choose the visual identity of your film.
      </p>

      <label style={styles.label}>Visual Style</label>
      <select
        style={styles.input}
        value={data.style}
        onChange={e => updateField('style', e.target.value)}
      >
        <option>Hollywood Cinematic Realism</option>
        <option>Documentary Realism</option>
        <option>Historical Epic</option>
        <option>Science Fiction</option>
        <option>Fantasy Cinematic</option>
        <option>Thriller Cinematic</option>
      </select>
    </div>

    <button
      style={{
        ...styles.button,
        width: '100%',
        padding: '15px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #d9b765, #a98236)',
        color: '#17130b',
        fontWeight: 'bold',
        fontSize: '15px'
      }}
      onClick={saveProject}
    >
      💾 Save Project
    </button>
</section>
)}
{activeTab === 'characters' && (
  <section style={{
    ...styles.section,
    background: '#10121b',
    color: '#ffffff',
    padding: '24px',
    borderRadius: '18px',
    border: '1px solid #34313a'
  }}>

    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '24px'
    }}>
      <div>
        <p style={{
          color: '#d6b56d',
          fontSize: '12px',
          letterSpacing: '3px',
          fontWeight: 'bold'
        }}>
          NIYIGENA STUDIO
        </p>

        <h2 style={{
          color: '#ffffff',
          fontSize: '28px',
          margin: '5px 0'
        }}>
          Character Studio
        </h2>

        <p style={{ color: '#a5a5b0', margin: 0 }}>
          Create and manage your film characters
        </p>
      </div>

      <button
        style={{
          ...styles.button,
          background: '#d6b56d',
          color: '#151515',
          fontWeight: 'bold',
          padding: '12px 18px',
          borderRadius: '10px'
        }}
        onClick={addCharacter}
      >
        + Add Character
      </button>
    </div>

    {data.characters.length === 0 && (
      <div style={{
        textAlign: 'center',
        padding: '45px 15px',
        background: '#191b27',
        border: '1px dashed #55505b',
        borderRadius: '14px'
      }}>
        <div style={{ fontSize: '42px' }}>👤</div>
        <h3 style={{ color: '#ffffff' }}>
          No Characters Yet
        </h3>
        <p style={{ color: '#a5a5b0' }}>
          Add your first character to start building your film.
        </p>
      </div>
    )}

    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
      gap: '18px'
    }}>
      {data.characters.map((character, index) => (
        <div
          key={character.id}
          style={{
            background: '#191b27',
            border: '1px solid #393744',
            borderRadius: '15px',
            padding: '18px',
            minWidth: 0
          }}
        >
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px'
          }}>
            <h3 style={{ color: '#d6b56d', margin: 0 }}>
              Character {index + 1}
            </h3>
            <span style={{ color: '#888899', fontSize: '12px' }}>
              FILM CAST
            </span>
          </div>

          <div style={{
            width: '100%',
            height: '190px',
            background: '#252735',
            borderRadius: '12px',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '18px'
          }}>
            {character.photo ? (
              <img
                src={character.photo}
                alt={character.name || 'Character reference'}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            ) : (
              <span style={{ fontSize: '55px' }}>👤</span>
            )}
          </div>

          <label style={{
            ...styles.label,
            color: '#d6b56d'
          }}>
            Character Name
          </label>

          <input
            style={{
              ...styles.input,
              width: '100%',
              boxSizing: 'border-box',
              background: '#252735',
              color: '#ffffff',
              border: '1px solid #454554',
              borderRadius: '8px',
              padding: '12px'
            }}
            value={character.name}
            onChange={e =>
              updateCharacter(character.id, 'name', e.target.value)
            }
            placeholder="Character name"
          />

          <label style={{
            ...styles.label,
            color: '#d6b56d',
            marginTop: '15px',
            display: 'block'
          }}>
            Character Description
          </label>

          <textarea
            style={{
              ...styles.input,
              width: '100%',
              boxSizing: 'border-box',
              minHeight: '110px',
              background: '#252735',
              color: '#ffffff',
              border: '1px solid #454554',
              borderRadius: '8px',
              padding: '12px'
            }}
            value={character.description}
            onChange={e =>
              updateCharacter(
                character.id,
                'description',
                e.target.value
              )
            }
            placeholder="Describe this character..."
            rows={4}
          />

          <label style={{
            ...styles.label,
            color: '#d6b56d',
            display: 'block',
            marginTop: '15px'
          }}>
            Reference Photo
          </label>

          <input
            style={{
              ...styles.input,
              width: '100%',
              boxSizing: 'border-box',
              color: '#ffffff',
              background: '#252735',
              borderRadius: '8px',
              padding: '10px'
            }}
            type="file"
            accept="image/*"
            onChange={e =>
              uploadCharacterPhoto(
                character.id,
                e.target.files?.[0]
              )
            }
          />

          <button
            style={{
              ...styles.danger,
              width: '100%',
              marginTop: '20px',
              padding: '11px',
              borderRadius: '8px'
            }}
            onClick={() => deleteCharacter(character.id)}
          >
            Delete Character
          </button>
        </div>
      ))}
    </div>
  </section>
)}

          {activeTab === 'scenes' && (
                  <section style={styles.section}>
                            <h2 style={styles.heading}>3. Scene Studio</h2>

                                      <button style={styles.button} onClick={addScene}>
                                                  + Add Scene
                                                            </button>

                                                                      {data.scenes.length === 0 && (
                                                                                  <p>No scenes added yet.</p>
                                                                                            )}

                                                                                                      {data.scenes.map((scene, index) => (
                                                                                                                  <div key={scene.id} style={styles.card}>
                                                                                                                                <h3>Scene {index + 1}</h3>                                                                                                <label style={styles.label}>Scene Name</label>
                                                                                                                                              <input
                                                                                                                                                              style={styles.input}
                                                                                                                                                                              value={scene.name}
                                                                                                                                                                                              onChange={e =>
                                                                                                                                                                                                                updateScene(scene.id, 'name', e.target.value)
                                                                                                                                                                                                                                }
                                                                                                                                                                                                                                              />

                                                                                                                                                                                                                                                            <label style={styles.label}>Scene Description</label>
                                                                                                                                                                                                                                                                          <textarea
                                                                                                                                                                                                                                                                                          style={styles.input}
                                                                                                                                                                                                                                                                                                          value={scene.description}
                                                                                                                                                                                                                                                                                                                          onChange={e =>
                                                                                                                                                                                                                                                                                                                                            updateScene(
                                                                                                                                                                                                                                                                                                                                                                scene.id,
                                                                                                                                                                                                                                                                                                                                                                                    'description',
                                                                                                                                                                                                                                                                                                                                                                                                        e.target.value
                                                                                                                                                                                                                                                                                                                                                                                                                          )
                                                                                                                                                                                                                                                                                                                                                                                                                                          }
                                                                                                                                                                                                                                                                                                                                                                                                                                                          placeholder="Describe what happens in this scene..."
                                                                                                                                                                                                                                                                                                                                                                                                                                                                          rows={5}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        />

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      <h4>Characters in this Scene</h4>

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    {data.characters.map(character => (
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    <label
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      key={character.id}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        style={{
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            display: 'block',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                margin: '10px 0',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  }}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    <input
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        type="checkbox"
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            checked={scene.characters.includes(character.id)}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                onChange={() =>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      toggleSceneCharacter(scene.id, character.id)
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            />
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              {' '}{character.name || 'Unnamed Character'}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              </label>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            ))}

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          <button
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          style={styles.danger}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          onClick={() => deleteScene(scene.id)}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          Delete Scene
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        </button>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    </div>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              ))}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      </section>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            )}                                                                                                                                      {activeTab === 'prompt' && (
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    <section style={styles.section}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              <h2 style={styles.heading}>4. AI Studio</h2>

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        <p>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    Generate a complete cinematic prompt using your
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                project, characters and scenes.
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          </p>

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    <button style={styles.button} onClick={makePrompt}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                Generate AI Prompt
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          </button>
<button
  style={styles.button}
    onClick={generateVideo}
    >
      Generate Video
      </button> 
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            <button
  style={styles.button}
  onClick={checkExistingVideo}
>
  Check My Video
</button>
{videoUrl && (
  <div style={{ marginTop: '20px' }}>
    <h3 style={{ color: '#d6b56d' }}>
      Your Generated Video
    </h3>

    <video
      src={videoUrl}
      controls
      playsInline
      style={{
        width: '100%',
        maxWidth: '400px',
        borderRadius: '12px'
      }}
    />
  </div>
)}

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    {generatedPrompt && (
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                <>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              <h3>Your Film Prompt</h3>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            <div style={styles.prompt}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            {generatedPrompt}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          </div>

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        <button style={styles.button} onClick={copyPrompt}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        Copy Prompt
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      </button>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  </>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            )}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    </section>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          )}                                                                                                                                   <footer style={styles.section}>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  <p>Niyigena Studio</p>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          <p>Creative Film Production Workspace</p>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    </footer>
  </>
)}
</main>
);
  }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

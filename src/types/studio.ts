
export type Character = {
  id: number;
  name: string;
  description: string;
  photo: string;
};

export type Scene = {
  id: number;
  name: string;
  description: string;
  characters: number[];
};

export type ProjectData = {
  project: string;
  story: string;
  mainCharacter: string;
  style: string;
  characters: Character[];
  scenes: Scene[];
};

export type Tab =
  | 'home'
  | 'project'
  | 'projects'
  | 'film'
  | 'characters'
  | 'scenes'
  | 'prompt'
  | 'ad'
  | 'marketing'
  | 'vfx'
  | 'templates'
  | 'agent'
  | 'chats'
  | 'assets'
  | 'brand'
  | 'voice'
  | 'library'
  | 'team'
  | 'favorites'
  | 'videos';

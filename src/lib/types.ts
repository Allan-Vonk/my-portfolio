export type Status = 'active' | 'finished';
export type PostType = 'personal' | 'work' | 'school' | 'game-jam';

export const TYPE_LABELS: Record<PostType, string> = {
  personal: 'Personal',
  work: 'Work',
  school: 'School',
  'game-jam': 'Game jam',
};

export const STATUS_LABELS: Record<Status, string> = {
  active: '● Active',
  finished: '✓ Finished',
};

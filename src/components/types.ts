export interface SortableItemProps {
  id: string;
  value: number;
  isSorted: boolean;
  isActiveBoundary: boolean;
  status: 'neutral' | 'correct' | 'wrong';
}
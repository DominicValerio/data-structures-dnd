import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SortableItemProps {
  id: string;
  value: number;
  isSorted: boolean;
  isActiveBoundary: boolean; // <--- Add this to your props interface
  status: 'neutral' | 'correct' | 'wrong';
}

export function SortableItem({ id, value, isSorted, isActiveBoundary, status }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // 1. Default Baseline Styling (Unsorted Section)
  let themeStyles = "bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-500 shadow-md";
  
  // 2. Sorted Section Styling
  if (isSorted) {
    themeStyles = "bg-emerald-950/40 border-emerald-700 text-emerald-300 shadow-emerald-950/10 hover:border-emerald-500";
  }

  // 3. Active Target Boundary Highlight (The first unsorted element to grab next)
  if (isActiveBoundary) {
    themeStyles = "bg-slate-800 border-amber-500 ring-2 ring-amber-500/30 text-amber-400 shadow-lg shadow-amber-500/5 animate-pulse hover:border-amber-400";
  }

  // 4. Override feedback color animations on drag completion evaluations
  if (status === 'correct') {
    themeStyles = "bg-emerald-500 border-emerald-300 text-white shadow-lg shadow-emerald-500/20 scale-105 duration-75";
  } else if (status === 'wrong') {
    themeStyles = "bg-rose-600 border-rose-400 text-white shadow-lg shadow-rose-600/30 scale-95 duration-75 animate-bounce";
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`w-14 h-14 flex flex-col items-center justify-center font-bold text-lg rounded-xl border select-none cursor-grab active:cursor-grabbing transition-all duration-300 touch-none relative
        ${isDragging ? 'bg-indigo-600 border-indigo-400 text-white shadow-2xl scale-105 z-50 opacity-90' : themeStyles}`}
    >
      {value}
      
      {/* Optional minimal micro-text indicator above or inside the card */}
      {isActiveBoundary && (
        <span className="absolute -top-5 text-[10px] uppercase tracking-wider font-extrabold text-amber-500 animate-none">
          Next
        </span>
      )}
    </div>
  );
}
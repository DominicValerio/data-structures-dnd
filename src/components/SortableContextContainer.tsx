import { 
  DndContext, 
  closestCenter, 
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import { 
  SortableContext, 
  horizontalListSortingStrategy 
} from '@dnd-kit/sortable';
import { SortableItem } from './SortableItem';

interface SortableContextContainerProps {
  items: number[];
  sortedBoundary: number;
  currentScanIdx?: number;     // Used as jPointer (Quick Sort) or Left Scan Pointer (Bubble Sort)
  iPointer?: number;           // Used for Quick Sort partitioning boundary tracking
  pivotIdx?: number;           // Used for Quick Sort pivot element tracking
  isSortedFromRight?: boolean; // Set to true for Bubble Sort (Right-to-Left lock)
  lockedIndices?: number[];    // Set for non-linear sorting arrays like Quick Sort
  correctCardId: string | null;
  wrongCardId: string | null;
  onDragEnd: (event: DragEndEvent) => void;
  onItemClick?: (value: number) => void;
}

export function SortableContextContainer({
  items,
  sortedBoundary,
  currentScanIdx,
  iPointer,
  pivotIdx,
  isSortedFromRight = false,
  lockedIndices,
  correctCardId,
  wrongCardId,
  onDragEnd,
  onItemClick,
}: SortableContextContainerProps) {
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items.map(String)} strategy={horizontalListSortingStrategy}>
        <div className="flex gap-3 p-4 bg-slate-950 border border-slate-800 rounded-lg justify-center items-center min-h-[120px]">
          {items.map((value, index) => {
            const idStr = value.toString();
            
            // 1. Evaluate partition sorting zone constraints dynamically
            const itemIsSorted = lockedIndices
              ? lockedIndices.includes(index)
              : isSortedFromRight 
                ? index >= sortedBoundary 
                : index < sortedBoundary;

            // 2. Identify Quick Sort pointer profiles
            const isPivot = index === pivotIdx;
            const isActiveTarget = index === currentScanIdx;
            const isBoundaryLine = iPointer !== undefined && index === iPointer;

            // 4. Clean up the "Next" boundary highlight mapping
            // Only highlight the target scan index (j) or the single selection/insertion boundary element.
            // We explicitly exclude the pivot and boundary marker (i) from showing the standard "Next" badge.
            const isStandardActive = currentScanIdx !== undefined && currentScanIdx >= 0
              ? (isSortedFromRight ? (index === currentScanIdx || index === currentScanIdx + 1) : index === currentScanIdx)
              : index === sortedBoundary;

            // 5. Inject ambient glow rings for Quick Sort layouts
            let customHighlightClass = "";
            if (pivotIdx !== undefined && isPivot) {
              customHighlightClass = "ring-2 ring-purple-500 border-purple-400 bg-purple-950/20";
            } else if (iPointer !== undefined && isBoundaryLine) {
              customHighlightClass = "ring-2 ring-blue-500 border-blue-400 bg-blue-950/20";
            } else if (pivotIdx !== undefined && isActiveTarget) {
              customHighlightClass = "ring-2 ring-amber-500 border-amber-400 bg-amber-950/20";
            }

            return (
              <div 
                key={value} 
                onClick={() => onItemClick?.(value)}
                className={`rounded-lg transition-all duration-200 ${customHighlightClass}`}
              >
                <SortableItem 
                  id={idStr} 
                  value={value} 
                  isSorted={itemIsSorted}
                  // REMOVED: isPivot and isBoundaryLine will no longer trigger the standard "Next" layout states
                  isActiveBoundary={isStandardActive} 
                  status={
                    idStr === correctCardId ? 'correct' : idStr === wrongCardId ? 'wrong' : 'neutral'
                  }
                />
              </div>
            );
          })}
        </div>
      </SortableContext>
    </DndContext>
  );
}
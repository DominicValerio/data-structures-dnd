import { useState } from 'react';
import { DragEndEvent } from '@dnd-kit/core';
import { SortableContextContainer } from './SortableContextContainer';

// Structure to track subarray boundaries waiting to be partitioned
interface PartitionRange {
  low: number;
  high: number;
}

export default function QuickSortSandbox() {
  const [items, setItems] = useState<number[]>([4, 2, 6, 1, 5, 3]);
  const [feedback, setFeedback] = useState<string>("Quick Sort begins! Look at the current subarray. The purple card is your Pivot. Compare the first card against it.");
  
  // Track permanently locked/sorted indices across the canvas
  const [lockedIndices, setLockedIndices] = useState<number[]>([]);

  // Stack to track upcoming partitions (Lomuto tree control)
  const [rangeStack, setRangeStack] = useState<PartitionRange[]>([{ low: 0, high: 5 }]);
  
  // Active state pointers inside the current partition range
  const [lowBound, setLowBound] = useState<number>(0);
  const [highBound, setHighBound] = useState<number>(5);
  const [iPointer, setIPointer] = useState<number>(-1); // Lomuto smaller-element boundary index
  const [jPointer, setJPointer] = useState<number>(0);  // Scanner index (Active target)

  // Visual state feedback cues
  const [correctCardId, setCorrectCardId] = useState<string | null>(null);
  const [wrongCardId, setWrongCardId] = useState<string | null>(null);
  const [isProcessingReset, setIsProcessingReset] = useState<boolean>(false);

  const pivotVal = items[highBound];
  const scanVal = items[jPointer];

  // Handle a direct tap/click on a card to advance when no swap is needed
  const handleItemClick = (clickedValue: number) => {
    if (isProcessingReset || jPointer >= highBound || jPointer < 0) return;

    // The user must click the active scanner card (jPointer) to confirm it stays put
    if (clickedValue === scanVal) {
      const swapRequired = scanVal <= pivotVal;

      if (!swapRequired) {
        setCorrectCardId(clickedValue.toString());
        setFeedback(`Correct! ${scanVal} > pivot (${pivotVal}), so it stays on the right side.`);
        
        setTimeout(() => {
          setCorrectCardId(null);
          advanceQuickSort(iPointer, jPointer + 1, items);
        }, 600);
      } else {
        setFeedback(`Incorrect: ${scanVal} <= pivot (${pivotVal}). You must drag to swap it with index ${iPointer + 1}!`);
        setWrongCardId(clickedValue.toString());
        triggerErrorReset();
      }
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (isProcessingReset) return;

    const { active, over } = event;
    if (!over) return;

    const activeIdStr = active.id.toString();
    const oldIndex = items.indexOf(Number(active.id));
    const newIndex = items.indexOf(Number(over.id));

    // Handle standard scanning phase: checking active item against pivot
    if (jPointer < highBound) {
      const swapRequired = scanVal <= pivotVal;
      const targetSwapIndex = iPointer + 1;

      if (!swapRequired) {
        setFeedback(`No swap needed! ${scanVal} is larger than pivot (${pivotVal}). Just click the item to progress.`);
        setWrongCardId(activeIdStr);
        triggerErrorReset();
        return;
      }

      // Verify the drag explicitly targets the next open boundary partition index
      const validSwap = 
        (oldIndex === jPointer && newIndex === targetSwapIndex) || 
        (oldIndex === targetSwapIndex && newIndex === jPointer);

      if (validSwap) {
        const updatedItems = [...items];
        updatedItems[oldIndex] = items[newIndex];
        updatedItems[newIndex] = items[oldIndex];

        setItems(updatedItems);
        setCorrectCardId(activeIdStr);
        setFeedback(`Correct swap! Swapped ${scanVal} into the smaller element partition.`);

        setTimeout(() => {
          setCorrectCardId(null);
          advanceQuickSort(targetSwapIndex, jPointer + 1, updatedItems);
        }, 800);
      } else {
        setFeedback(`Strict Mode: Swap index ${jPointer} (value: ${scanVal}) with the boundary slot index ${targetSwapIndex}.`);
        setWrongCardId(activeIdStr);
        triggerErrorReset();
      }
    } 
    // Handle End-of-Partition Phase: Swapping Pivot into its final landing position
    else if (jPointer === highBound) {
      const targetPivotIdx = iPointer + 1;
      const validPivotSwap = 
        (oldIndex === highBound && newIndex === targetPivotIdx) || 
        (oldIndex === targetPivotIdx && newIndex === highBound);

      if (validPivotSwap) {
        const updatedItems = [...items];
        updatedItems[oldIndex] = items[newIndex];
        updatedItems[newIndex] = items[oldIndex];

        setItems(updatedItems);
        setCorrectCardId(activeIdStr);
        
        // Lock this pivot permanently
        const newLocked = [...lockedIndices, targetPivotIdx];
        setLockedIndices(newLocked);
        setFeedback(`Excellent! Pivot ${pivotVal} is now placed in its absolute sorted position.`);

        setTimeout(() => {
          setCorrectCardId(null);
          processNextRanges(targetPivotIdx, updatedItems, newLocked);
        }, 800);
      } else {
        setFeedback(`Partition end! You must drag the Pivot (${pivotVal}) to its correct target index location: ${targetPivotIdx}.`);
        setWrongCardId(activeIdStr);
        triggerErrorReset();
      }
    }
  };

  const advanceQuickSort = (nextI: number, nextJ: number, currentItems: number[]) => {
    setIPointer(nextI);
    setJPointer(nextJ);

    if (nextJ < highBound) {
      setFeedback(`Compare item ${currentItems[nextJ]} against pivot (${currentItems[highBound]}).`);
    } else {
      setFeedback(`Loop complete for this segment! Now drag the Pivot (${currentItems[highBound]}) to its final destination at index ${nextI + 1}.`);
    }
  };

  const processNextRanges = (pivotFinalIdx: number, currentItems: number[], currentLocked: number[]) => {
    const nextStack = [...rangeStack];
    // Pop the current partition layout segment off our tree tracking line
    nextStack.pop();

    // Push right partition range if it contains valid elements
    if (pivotFinalIdx + 1 < highBound) {
      nextStack.push({ low: pivotFinalIdx + 1, high: highBound });
    } else if (pivotFinalIdx + 1 === highBound) {
      currentLocked.push(highBound);
    }

    // Push left partition range if it contains valid elements
    if (lowBound < pivotFinalIdx - 1) {
      nextStack.push({ low: lowBound, high: pivotFinalIdx - 1 });
    } else if (lowBound === pivotFinalIdx - 1) {
      currentLocked.push(lowBound);
    }

    setLockedIndices([...currentLocked]);

    if (nextStack.length > 0) {
      const nextRange = nextStack[nextStack.length - 1];
      setRangeStack(nextStack);
      setLowBound(nextRange.low);
      setHighBound(nextRange.high);
      setIPointer(nextRange.low - 1);
      setJPointer(nextRange.low);
      setFeedback(`Moving to next partition window: Subarray from index ${nextRange.low} to ${nextRange.high}. New pivot: ${currentItems[nextRange.high]}.`);
    } else {
      // Complete state reached! Mark everything locked
      setFeedback("🎉 Success! The entire array has been fully partitioned and sorted using Quick Sort!");
      setJPointer(-1);
      setIPointer(-2);
      setLowBound(-1);
      setHighBound(-1);
      setLockedIndices(Array.from({ length: currentItems.length }, (_, i) => i));
    }
  };

  const triggerErrorReset = () => {
    setIsProcessingReset(true);
    setTimeout(() => {
      setWrongCardId(null);
      setIsProcessingReset(false);
    }, 1200);
  };

  const resetArray = () => {
    setItems([4, 2, 6, 1, 5, 3]);
    setLockedIndices([]);
    setRangeStack([{ low: 0, high: 5 }]);
    setLowBound(0);
    setHighBound(5);
    setIPointer(-1);
    setJPointer(0);
    setFeedback("Quick Sort begins! Look at the current subarray. The purple card is your Pivot. Compare the first card against it.");
    setCorrectCardId(null);
    setWrongCardId(null);
    setIsProcessingReset(false);
  };

  return (
    <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Quick Sort Sandbox (Lomuto)</h2>
          <p className="text-xs text-indigo-400 font-mono mt-1">
            Active Window Indices: [{lowBound} to {highBound}] | Subarrays Left: {rangeStack.length}
          </p>
        </div>
        <button 
          onClick={resetArray}
          className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-medium transition"
        >
          Reset Array
        </button>
      </div>

      <SortableContextContainer 
        items={items}
        sortedBoundary={-1} 
        currentScanIdx={jPointer}
        iPointer={iPointer}
        pivotIdx={highBound}
        lockedIndices={lockedIndices}
        correctCardId={correctCardId}
        wrongCardId={wrongCardId}
        onDragEnd={handleDragEnd}
        onItemClick={handleItemClick}
      />

      {/* Tripartite Color Legend System */}
      <div className="grid grid-cols-2 sm:flex gap-4 text-xs justify-center items-center font-mono border-t border-b border-slate-800 py-3">
        <div className="flex items-center gap-1.5 text-purple-400">
          <span className="w-3 h-3 bg-purple-950 border border-purple-500 rounded ring-1 ring-purple-500/30"></span> Active Pivot
        </div>
        <div className="flex items-center gap-1.5 text-amber-400">
          <span className="w-3 h-3 bg-amber-950 border border-amber-500 rounded ring-1 ring-amber-500/30"></span> Active Target (j)
        </div>
        <div className="flex items-center gap-1.5 text-blue-400">
          <span className="w-3 h-3 bg-blue-950 border border-blue-500 rounded ring-1 ring-blue-500/30"></span> Boundary Marker (i)
        </div>
        <div className="flex items-center gap-1.5 text-emerald-400">
          <span className="w-3 h-3 bg-emerald-950 border border-emerald-500 rounded"></span> Placed & Locked
        </div>
      </div>

      <div className={`p-3 rounded-lg text-sm border font-medium transition-colors duration-200 text-center
        ${wrongCardId 
          ? 'bg-rose-950/40 border-rose-900 text-rose-300' 
          : correctCardId 
          ? 'bg-emerald-950/40 border-emerald-900 text-emerald-300' 
          : 'bg-slate-950 border-slate-800 text-slate-300'}`}
      >
        {feedback}
      </div>
    </div>
  );
}
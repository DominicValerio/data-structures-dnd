import { useState } from 'react';
import { DragEndEvent } from '@dnd-kit/core';
import { SortableContextContainer } from './SortableContextContainer';

export default function BubbleSortSandbox() {
  const [items, setItems] = useState<number[]>([5, 2, 4, 6, 1, 3]);
  const [feedback, setFeedback] = useState<string>("Compare the first two adjacent items. Swap them or click if already in order!");
  
  const [sortedCountRight, setSortedCountRight] = useState<number>(0);
  const [currentScanIdx, setCurrentScanIdx] = useState<number>(0);

  const [correctCardId, setCorrectCardId] = useState<string | null>(null);
  const [wrongCardId, setWrongCardId] = useState<string | null>(null);
  const [isProcessingReset, setIsProcessingReset] = useState<boolean>(false);

  const leftIdx = currentScanIdx;
  const rightIdx = currentScanIdx + 1;
  const leftVal = items[leftIdx];
  const rightVal = items[rightIdx];

  // Handle a direct tap/click on a card
  const handleItemClick = (clickedValue: number) => {
    if (isProcessingReset || currentScanIdx < 0) return;

    // Check if the clicked card is part of the active scanning pair
    if (clickedValue === leftVal || clickedValue === rightVal) {
      const swapRequired = leftVal > rightVal;

      if (!swapRequired) {
        // Correct choice! No swap needed, progress forward.
        setCorrectCardId(clickedValue.toString());
        setFeedback(`Correct! ${leftVal} <= ${rightVal}, so no swap is needed.`);
        
        setTimeout(() => {
          setCorrectCardId(null);
          advanceBubblePass();
        }, 600);
      } else {
        // Incorrect choice: They tapped a pair that needs an active swap mutation
        setFeedback(`Incorrect: ${leftVal} is larger than ${rightVal}. You must drag to swap them!`);
        setWrongCardId(clickedValue.toString());
        setIsProcessingReset(true);
        setTimeout(() => {
          setWrongCardId(null);
          setIsProcessingReset(false);
        }, 1200);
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

    const swapRequired = leftVal > rightVal;

    if (!swapRequired) {
      // If they somehow managed to drag items that were already fine
      setFeedback(`No swap needed! ${leftVal} is already smaller than or equal to ${rightVal}. Just click it.`);
      setWrongCardId(activeIdStr);
      setIsProcessingReset(true);
      setTimeout(() => {
        setWrongCardId(null);
        setIsProcessingReset(false);
      }, 1200);
      return;
    }

    // Verify the drag explicitly completes a swap between our scanning pointers
    const validPairSwap = 
      (oldIndex === leftIdx && newIndex === rightIdx) || 
      (oldIndex === rightIdx && newIndex === leftIdx);

    if (validPairSwap) {
      const updatedItems = [...items];
      updatedItems[leftIdx] = rightVal;
      updatedItems[rightIdx] = leftVal;

      setItems(updatedItems);
      setCorrectCardId(activeIdStr);
      setFeedback(`Correct! Swapped ${leftVal} and ${rightVal}.`);
      
      setTimeout(() => {
        setCorrectCardId(null);
        advanceBubblePass(updatedItems);
      }, 800);
    } else {
      setFeedback(`Strict Mode: You must swap the active adjacent pair (Values: ${leftVal} and ${rightVal}).`);
      setWrongCardId(activeIdStr);
      setIsProcessingReset(true);
      setTimeout(() => {
        setWrongCardId(null);
        setIsProcessingReset(false);
      }, 1200);
    }
  };

  const advanceBubblePass = (currentItems = items) => {
    const maxScanIdx = currentItems.length - 2 - sortedCountRight;

    if (currentScanIdx < maxScanIdx) {
      const nextIdx = currentScanIdx + 1;
      setCurrentScanIdx(nextIdx);
      setFeedback(`Moving on: Compare ${currentItems[nextIdx]} and ${currentItems[nextIdx + 1]}.`);
    } else {
      const nextSortedCount = sortedCountRight + 1;
      setSortedCountRight(nextSortedCount);

      if (nextSortedCount >= currentItems.length - 1) {
        setFeedback("🎉 Amazing! The entire array is fully sorted using Bubble Sort!");
        setCurrentScanIdx(-1);
      } else {
        setCurrentScanIdx(0);
        setFeedback(`Pass complete! The value ${currentItems[currentItems.length - nextSortedCount]} has bubbled to its final spot. Starting next pass.`);
      }
    }
  };

  const resetArray = () => {
    setItems([5, 2, 4, 6, 1, 3]);
    setSortedCountRight(0);
    setCurrentScanIdx(0);
    setFeedback("Compare the first two adjacent items. Swap them or click if already in order!");
    setCorrectCardId(null);
    setWrongCardId(null);
    setIsProcessingReset(false);
  };

  const standardSortedBoundary = items.length - sortedCountRight;

  return (
    <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Bubble Sort Sandbox</h2>
          <p className="text-xs text-indigo-400 font-mono mt-1">
            Sorted from Right: {sortedCountRight} / {items.length} elements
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
        sortedBoundary={standardSortedBoundary}
        currentScanIdx={currentScanIdx}
        isSortedFromRight={true}
        correctCardId={correctCardId}
        wrongCardId={wrongCardId}
        onDragEnd={handleDragEnd}
        onItemClick={handleItemClick} // <--- Pass the listener down here
      />

      <div className="flex gap-4 text-xs justify-center items-center font-mono border-t border-b border-slate-800 py-2">
        <div className="flex items-center gap-1.5 text-slate-400">
          <span className="w-3 h-3 bg-slate-800 border border-slate-700 rounded"></span> Unsorted Partition
        </div>
        <div className="flex items-center gap-1.5 text-amber-500">
          <span className="w-3 h-3 bg-slate-800 border border-amber-500 rounded ring-2 ring-amber-500/30"></span> Scanning Pair Target
        </div>
        <div className="flex items-center gap-1.5 text-emerald-400">
          <span className="w-3 h-3 bg-emerald-950 border border-emerald-500 rounded"></span> Locked (Bubbled) Section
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
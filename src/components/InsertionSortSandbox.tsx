import { useState } from 'react';
import { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { SortableContextContainer } from './SortableContextContainer';

export default function InsertionSortSandbox() {
  const [items, setItems] = useState<number[]>([5, 2, 4, 6, 1, 3]);
  const [feedback, setFeedback] = useState<string>("Grab the first unsorted item and insert it correctly!");
  
  // Insertion Sort starts assuming the first item (index 0) is already sorted.
  const [sortedBoundary, setSortedBoundary] = useState<number>(1);
  
  // Visual state cues for item feedback loops
  const [correctCardId, setCorrectCardId] = useState<string | null>(null);
  const [wrongCardId, setWrongCardId] = useState<string | null>(null);
  const [isProcessingReset, setIsProcessingReset] = useState<boolean>(false);

  const handleDragEnd = (event: DragEndEvent) => {
    if (isProcessingReset) return;

    const { active, over } = event;
    const activeIdStr = active.id.toString();
    const oldIndex = items.indexOf(Number(active.id));

    // 1. Strict Mode Check: Did they pick up the correct item?
    if (oldIndex !== sortedBoundary) {
      setFeedback(`Strict Mode: You must pick up the first element of the unsorted section (value: ${items[sortedBoundary]}).`);
      setWrongCardId(activeIdStr);
      setIsProcessingReset(true);
      
      setTimeout(() => {
        setWrongCardId(null);
        setIsProcessingReset(false);
      }, 1000);
      return;
    }

    // 2. Edge Case Handle: Did they drop it in place or drop it out of bounds?
    if (!over || active.id === over.id) {
      const leftNeighbor = items[oldIndex - 1];
      
      // If the item is already bigger than its left neighbor, staying put IS correct!
      if (items[oldIndex] >= leftNeighbor) {
        setCorrectCardId(activeIdStr);
        setSortedBoundary((prev) => prev + 1);
        setFeedback(`Correct! ${active.id} is already in its proper sorted position.`);
        
        if (sortedBoundary + 1 >= items.length) {
          setFeedback("🎉 Excellent! The entire array is fully sorted!");
        }
        setTimeout(() => setCorrectCardId(null), 800);
      } else {
        // It belongs somewhere to the left but they dropped it back down without moving it
        setFeedback(`Not quite. ${active.id} needs to be inserted further to the left.`);
        setWrongCardId(activeIdStr);
        setIsProcessingReset(true);
        
        setTimeout(() => {
          setWrongCardId(null);
          setIsProcessingReset(false);
        }, 1000);
      }
      return; 
    }

    // 3. Standard shifting array reorder logic
    const newIndex = items.indexOf(Number(over.id));
    const updatedItems = arrayMove(items, oldIndex, newIndex);

    // Verify if the chosen new destination results in a perfectly sorted prefix
    let isSortedLocally = true;
    for (let k = 0; k <= sortedBoundary; k++) {
      if (k > 0 && updatedItems[k] < updatedItems[k - 1]) {
        isSortedLocally = false;
        break;
      }
    }

    if (isSortedLocally) {
      setItems(updatedItems);
      setSortedBoundary((prev) => prev + 1);
      setCorrectCardId(activeIdStr);
      setFeedback(`Correct! ${active.id} is now sorted.`);

      if (sortedBoundary + 1 >= items.length) {
        setFeedback("🎉 Excellent! The entire array is fully sorted!");
      }

      setTimeout(() => setCorrectCardId(null), 800);
    } else {
      // Show error layout briefly, then shift back to baseline matrix
      setItems(updatedItems);
      setWrongCardId(activeIdStr);
      setFeedback(`Incorrect placement for ${active.id}. Snapping it back to try again.`);
      setIsProcessingReset(true);

      setTimeout(() => {
        setItems(items); // Revert to previous safe array state
        setWrongCardId(null);
        setIsProcessingReset(false);
      }, 1200);
    }
  };

  const resetArray = () => {
    setItems([5, 2, 4, 6, 1, 3]);
    setSortedBoundary(1);
    setFeedback("Grab the first unsorted item and insert it correctly!");
    setCorrectCardId(null);
    setWrongCardId(null);
    setIsProcessingReset(false);
  };

  return (
    <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Insertion Sort Sandbox</h2>
          <p className="text-xs text-indigo-400 font-mono mt-1">
            Sorted Sub-array Size: {sortedBoundary} / {items.length}
          </p>
        </div>
        <button 
          onClick={resetArray}
          className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-medium transition"
        >
          Reset Array
        </button>
      </div>

      {/* Shared Modular Canvas Container */}
      <SortableContextContainer 
        items={items}
        sortedBoundary={sortedBoundary}
        correctCardId={correctCardId}
        wrongCardId={wrongCardId}
        onDragEnd={handleDragEnd}
      />

      {/* Legend Map Helper for Insertion Sort context */}
      <div className="flex gap-4 text-xs justify-center items-center font-mono border-t border-b border-slate-800 py-2">
        <div className="flex items-center gap-1.5 text-emerald-400">
          <span className="w-3 h-3 bg-emerald-950 border border-emerald-500 rounded"></span> Sorted Partition
        </div>
        <div className="flex items-center gap-1.5 text-amber-500">
          <span className="w-3 h-3 bg-amber-950 border border-amber-600 rounded"></span> Active Partition Boundary
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <span className="w-3 h-3 bg-slate-800 border border-slate-700 rounded"></span> Unsorted Partition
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
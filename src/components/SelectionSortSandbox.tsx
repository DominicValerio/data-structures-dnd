import { useState } from 'react';
import { DragEndEvent } from '@dnd-kit/core';
import { SortableContextContainer } from './SortableContextContainer';

export default function SelectionSortSandbox() {
  const [items, setItems] = useState<number[]>([5, 2, 4, 6, 1, 3]);
  const [feedback, setFeedback] = useState<string>("Find the minimum element in the unsorted section and swap it into the boundary slot!");
  const [sortedBoundary, setSortedBoundary] = useState<number>(0);
  
  const [correctCardId, setCorrectCardId] = useState<string | null>(null);
  const [wrongCardId, setWrongCardId] = useState<string | null>(null);
  const [isProcessingReset, setIsProcessingReset] = useState<boolean>(false);

  const getUnsortedMinIndex = (currentItems: number[], boundary: number): number => {
    let minIdx = boundary;
    for (let i = boundary + 1; i < currentItems.length; i++) {
      if (currentItems[i] < currentItems[minIdx]) minIdx = i;
    }
    return minIdx;
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (isProcessingReset) return;

    const { active, over } = event;
    const activeIdStr = active.id.toString();
    const oldIndex = items.indexOf(Number(active.id));
    const correctMinIdx = getUnsortedMinIndex(items, sortedBoundary);
    const correctMinValue = items[correctMinIdx];

    if (oldIndex !== correctMinIdx) {
      setFeedback(`Selection Sort Rule: You must select the minimum element in the unsorted section (Value: ${correctMinValue}).`);
      setWrongCardId(activeIdStr);
      setIsProcessingReset(true);
      setTimeout(() => {
        setWrongCardId(null);
        setIsProcessingReset(false);
      }, 1200);
      return;
    }

    if (!over) return;
    const newIndex = items.indexOf(Number(over.id));

    if (newIndex === sortedBoundary) {
      const updatedItems = [...items];
      if (oldIndex !== newIndex) {
        const temp = updatedItems[oldIndex];
        updatedItems[oldIndex] = updatedItems[newIndex];
        updatedItems[newIndex] = temp;
      }

      setItems(updatedItems);
      setSortedBoundary((prev) => prev + 1);
      setCorrectCardId(activeIdStr);
      setFeedback(`Excellent! Swapped minimum element ${active.id} to the boundary position.`);

      if (sortedBoundary + 1 >= items.length - 1) {
        setFeedback("🎉 Array fully sorted using Selection Sort!");
        setSortedBoundary(items.length);
      }
      setTimeout(() => setCorrectCardId(null), 800);
    } else {
      setFeedback(`Close! You found the minimum item (${active.id}), but you must drop it precisely onto the boundary slot (Value: ${items[sortedBoundary]}).`);
      setWrongCardId(activeIdStr);
      setIsProcessingReset(true);

      const previewItems = [...items];
      if (oldIndex !== newIndex) {
        const temp = previewItems[oldIndex];
        previewItems[oldIndex] = previewItems[newIndex];
        previewItems[newIndex] = temp;
        setItems(previewItems);
      }

      setTimeout(() => {
        setItems(items);
        setWrongCardId(null);
        setIsProcessingReset(false);
      }, 1500);
    }
  };

  const resetArray = () => {
    setItems([5, 2, 4, 6, 1, 3]);
    setSortedBoundary(0);
    setFeedback("Find the minimum element in the unsorted section and swap it into the boundary slot!");
    setCorrectCardId(null);
    setWrongCardId(null);
    setIsProcessingReset(false);
  };

  return (
    <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Selection Sort Sandbox</h2>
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

      {/* Embedded Context Canvas View */}
      <SortableContextContainer 
        items={items}
        sortedBoundary={sortedBoundary}
        correctCardId={correctCardId}
        wrongCardId={wrongCardId}
        onDragEnd={handleDragEnd}
      />

      {/* Legend Map Helper */}
      <div className="flex gap-4 text-xs justify-center items-center font-mono border-t border-b border-slate-800 py-2">
        <div className="flex items-center gap-1.5 text-emerald-400">
          <span className="w-3 h-3 bg-emerald-950 border border-emerald-500 rounded"></span> Sorted Section
        </div>
        <div className="flex items-center gap-1.5 text-amber-500">
          <span className="w-3 h-3 bg-amber-950 border border-amber-600 rounded"></span> Boundary (Drop Target Slot)
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <span className="w-3 h-3 bg-slate-800 border border-slate-700 rounded"></span> Unsorted Section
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
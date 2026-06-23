import { useState } from 'react';
import { DragEndEvent } from '@dnd-kit/core';
import { SortableContextContainer } from './SortableContextContainer';

interface MergeStep {
  low: number;
  mid: number;
  high: number;
}

export default function MergeSortSandbox() {
  const [items, setItems] = useState<number[]>([4, 2, 6, 1, 5, 3]);
  const [feedback, setFeedback] = useState<string>("Merge Sort begins! The array is recursively split. Now, merge the small chunks by clicking or dragging the smaller item into the working layout.");

  // Tracks which indices are currently being merged in the active pass
  const [activeRange, setActiveRange] = useState<{ low: number; high: number }>({ low: 0, high: 1 });
  
  // Schedule of merge steps to execute (bottom-up merge sort engine approach)
  const [mergeQueue, setMergeQueue] = useState<MergeStep[]>([
    { low: 0, mid: 0, high: 1 }, // Merge [4] and [2]
    { low: 2, mid: 2, high: 3 }, // Merge [6] and [1]
    { low: 0, mid: 1, high: 3 }, // Merge [2,4] and [1,6]
    { low: 4, mid: 4, high: 5 }, // Merge [5] and [3]
    { low: 0, mid: 3, high: 5 }  // Final Merge [1,2,4,6] and [3,5]
  ]);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);

  console.log(activeRange, setMergeQueue)

  // Subarray tracking pointers for the active merge step
  const step = mergeQueue[currentStepIdx] || { low: 0, mid: 0, high: 1 };
  const [lPtr, setLPtr] = useState<number>(step.low);
  const [rPtr, setRPtr] = useState<number>(step.mid + 1);
  
  // Temporary array buffer holding the sorting state of the current merge step
  const [mergedBuffer, setMergedBuffer] = useState<number[]>([]);
  
  // Visual state cue IDs
  const [correctCardId, setCorrectCardId] = useState<string | null>(null);
  const [wrongCardId, setWrongCardId] = useState<string | null>(null);
  const [isProcessingReset, setIsProcessingReset] = useState<boolean>(false);

  // Determine the mathematically correct next value to choose
  const leftExhausted = lPtr > step.mid;
  const rightExhausted = rPtr > step.high;

  let correctValue: number;
  let correctSourceIdx: number;

  if (leftExhausted) {
    correctValue = items[rPtr];
    correctSourceIdx = rPtr;
  } else if (rightExhausted) {
    correctValue = items[lPtr];
    correctSourceIdx = lPtr;
  } else {
    if (items[lPtr] <= items[rPtr]) {
      correctValue = items[lPtr];
      correctSourceIdx = lPtr;
    } else {
      correctValue = items[rPtr];
      correctSourceIdx = rPtr;
    }
  }

  const handleSelection = (selectedValue: number, selectedIdx: number) => {
    if (isProcessingReset || currentStepIdx >= mergeQueue.length) return;

    if (selectedValue === correctValue && selectedIdx === correctSourceIdx) {
      setCorrectCardId(selectedValue.toString());
      const nextBuffer = [...mergedBuffer, selectedValue];
      setMergedBuffer(nextBuffer);
      setFeedback(`Correct! ${selectedValue} is the smaller of the available choices.`);

      // Advance pointers
      const nextL = correctSourceIdx === lPtr ? lPtr + 1 : lPtr;
      const nextR = correctSourceIdx === rPtr ? rPtr + 1 : rPtr;
      setLPtr(nextL);
      setRPtr(nextR);

      setTimeout(() => {
        setCorrectCardId(null);
        
        // Check if this specific merge segment window is complete
        if (nextL > step.mid && nextR > step.high) {
          // Write the sorted buffer back into the main items array
          const updatedItems = [...items];
          for (let i = 0; i < nextBuffer.length; i++) {
            updatedItems[step.low + i] = nextBuffer[i];
          }
          setItems(updatedItems);
          setMergedBuffer([]);

          // Move to next merge schedule job block
          const nextStep = currentStepIdx + 1;
          if (nextStep < mergeQueue.length) {
            setCurrentStepIdx(nextStep);
            const nextRange = mergeQueue[nextStep];
            setLPtr(nextRange.low);
            setRPtr(nextRange.mid + 1);
            setActiveRange({ low: nextRange.low, high: nextRange.high });
            setFeedback(`Segment merged! Moving to next blocks: Indices ${nextRange.low} through ${nextRange.high}.`);
          } else {
            // End of queue = fully processed!
            setFeedback("🎉 Success! The entire array has been perfectly combined and sorted via Merge Sort!");
            setActiveRange({ low: 0, high: items.length - 1 });
            setCurrentStepIdx(mergeQueue.length);
          }
        }
      }, 600);
    } else {
      setFeedback(`Incorrect: Compare the active items at left pointer (${leftExhausted ? 'Empty' : items[lPtr]}) and right pointer (${rightExhausted ? 'Empty' : items[rPtr]}). Select the smaller value!`);
      setWrongCardId(selectedValue.toString());
      setIsProcessingReset(true);
      setTimeout(() => {
        setWrongCardId(null);
        setIsProcessingReset(false);
      }, 1200);
    }
  };

  const handleItemClick = (clickedValue: number) => {
    const idx = items.indexOf(clickedValue);
    // Only accept actions from active lookahead heads
    if (idx === lPtr || idx === rPtr) {
      handleSelection(clickedValue, idx);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (isProcessingReset) return;
    const { active, over } = event;
    if (!over) return;

    const val = Number(active.id);
    const idx = items.indexOf(val);
    
    if (idx === lPtr || idx === rPtr) {
      handleSelection(val, idx);
    }
  };

  return (
    <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Merge Sort Sandbox</h2>
          <p className="text-xs text-indigo-400 font-mono mt-1">
            Active Merge Window: Indices [{step.low} to {step.high}] | Job Step: {currentStepIdx + 1}/{mergeQueue.length}
          </p>
        </div>
        <button 
          onClick={() => {
            setItems([4, 2, 6, 1, 5, 3]);
            setCurrentStepIdx(0);
            setLPtr(0);
            setRPtr(1);
            setActiveRange({ low: 0, high: 1 });
            setMergedBuffer([]);
            setFeedback("Merge Sort begins! Click or drag the smaller available item into the working layout.");
          }}
          className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-medium transition"
        >
          Reset Array
        </button>
      </div>

      {/* Primary Input Array Layout Grid Component */}
      <div>
        <p className="text-xs text-slate-400 font-mono mb-2 uppercase tracking-wide">Source Subarrays:</p>
        <SortableContextContainer 
          items={items}
          sortedBoundary={-1} 
          currentScanIdx={lPtr <= step.mid ? lPtr : -1} // Custom map: Left lookahead target highlights amber
          iPointer={rPtr <= step.high ? rPtr : -1}     // Custom map: Right lookahead target highlights blue
          lockedIndices={currentStepIdx >= mergeQueue.length ? items.keys() ? Array.from({length: items.length}, (_, i) => i) : [] : []}
          correctCardId={correctCardId}
          wrongCardId={wrongCardId}
          onDragEnd={handleDragEnd}
          onItemClick={handleItemClick}
        />
      </div>

      {/* Temporary Active Working Buffer Merge Queue Container Block */}
      <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 min-h-[100px] flex flex-col justify-center items-center space-y-2">
        <p className="text-xs text-slate-500 font-mono uppercase tracking-wide">Working Output Target Buffer</p>
        <div className="flex gap-2 min-h-[48px] items-center">
          {mergedBuffer.length === 0 ? (
            <span className="text-xs text-slate-600 italic font-mono">Select items above in ascending order...</span>
          ) : (
            mergedBuffer.map((val, idx) => (
              <div 
                key={`${val}-${idx}`} 
                className="w-10 h-12 bg-indigo-950/40 border border-indigo-500/50 rounded-md flex items-center justify-center text-indigo-200 font-bold shadow-md"
              >
                {val}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Dynamic Custom Legend System Map for Merge Sort Variables */}
      <div className="grid grid-cols-2 sm:flex gap-4 text-xs justify-center items-center font-mono border-t border-b border-slate-800 py-3">
        <div className="flex items-center gap-1.5 text-amber-400">
          <span className="w-3 h-3 bg-amber-950 border border-amber-500 rounded ring-1 ring-amber-500/30"></span> Left Head Head
        </div>
        <div className="flex items-center gap-1.5 text-blue-400">
          <span className="w-3 h-3 bg-blue-950 border border-blue-500 rounded ring-1 ring-blue-500/30"></span> Right Head Head
        </div>
        <div className="flex items-center gap-1.5 text-indigo-400">
          <span className="w-3 h-3 bg-indigo-950 border border-indigo-500 rounded"></span> Buffered Output
        </div>
        <div className="flex items-center gap-1.5 text-emerald-400">
          <span className="w-3 h-3 bg-emerald-950 border border-emerald-500 rounded"></span> Fully Sorted Array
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
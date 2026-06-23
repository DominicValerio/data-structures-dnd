import SelectionSortSandbox from "./components/SelectionSortSandbox"
import InsertionSortSandbox from "./components/InsertionSortSandbox"
import BubbleSortSandbox from "./components/BubbleSortSandbox"
import QuickSortSandbox from "./components/QuickSortSandbox"
import MergeSortSandbox from "./components/MergeSortSandbox"

function App() {
  return (
    <>
    <MergeSortSandbox></MergeSortSandbox>
      <QuickSortSandbox/>
     <BubbleSortSandbox></BubbleSortSandbox>
     <InsertionSortSandbox></InsertionSortSandbox>
     <SelectionSortSandbox></SelectionSortSandbox>
     
    </>
  )
}

export default App

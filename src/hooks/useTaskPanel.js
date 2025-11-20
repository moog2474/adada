import { useState, useCallback } from 'react';

export const useTaskPanel = (refs, view) => {
  const [isPanelOpened, setPanelOpened] = useState(false);
const [toolbarKey, setToolbarKey] = useState(0);
  const changePanelOpened = useCallback(() => {
    setPanelOpened((prev) => !prev);

    const activeRef =
      view === 'Жагсаалт' ? refs.gridRef :
      view === 'Канбан самбар' ? refs.kanbanRef : 
      view === 'Гант диаграмм' ? refs.ganttRef :
      refs.schedulerRef;

    activeRef?.current?.instance.option('focusedRowIndex', -1);
  }, [refs, view]);

  const changePanelPinned = useCallback(() => {
    refs.gridRef && refs.gridRef?.current?.instance.updateDimensions();
      setToolbarKey(prev => prev + 1);
  }, [refs.gridRef, view]);

  return { isPanelOpened, toolbarKey, setPanelOpened, changePanelOpened, changePanelPinned };
};

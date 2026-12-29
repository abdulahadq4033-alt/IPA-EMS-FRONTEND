import { createContext, useContext, useState } from 'react';

const SelectionContext = createContext(null);

export function SelectionProvider({ children }) {
  const [selectedId, setSelectedId] = useState(null);
  const [mode, setMode] = useState('select'); // select | move | rotate | scale
  return (
    <SelectionContext.Provider value={{ selectedId, setSelectedId, mode, setMode }}>
      {children}
    </SelectionContext.Provider>
  );
}

export function useSelection() {
  const ctx = useContext(SelectionContext);
  if (!ctx) throw new Error('useSelection must be used within SelectionProvider');
  return ctx;
}

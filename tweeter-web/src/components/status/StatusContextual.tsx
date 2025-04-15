import React, { createContext, useContext, useState } from "react";

// Interface for the context value
interface StatusContextType {
  statusUpdated: boolean;
  triggerStatusUpdate: () => void;
  resetStatusUpdate: () => void;
}

// Default context value
const defaultContextValue: StatusContextType = {
  statusUpdated: false,
  triggerStatusUpdate: () => {},
  resetStatusUpdate: () => {}
};

// Create the context
export const StatusContext = createContext<StatusContextType>(defaultContextValue);

// Custom hook to use the status context
export const useStatusContext = () => useContext(StatusContext);

// Provider component
interface Props {
  children: React.ReactNode;
}

export const StatusProvider: React.FC<Props> = ({ children }) => {
  const [statusUpdated, setStatusUpdated] = useState(false);

  const triggerStatusUpdate = () => {
    console.log("Status update triggered");
    setStatusUpdated(true);
  };

  const resetStatusUpdate = () => {
    console.log("Status update reset");
    setStatusUpdated(false);
  };

  return (
    <StatusContext.Provider
      value={{
        statusUpdated,
        triggerStatusUpdate,
        resetStatusUpdate
      }}
    >
      {children}
    </StatusContext.Provider>
  );
};
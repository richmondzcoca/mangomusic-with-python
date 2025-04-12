import React, {PropsWithChildren, createContext, useContext} from 'react';
import {useFunction} from '../hooks/useFunction';

export type TContext = {
  [K in keyof ReturnType<typeof useFunction>]: ReturnType<
    typeof useFunction
  >[K];
};

const GLobalContext = createContext<TContext | null>(null);

export const useGlobalContext = () => {
  return useContext(GLobalContext) as TContext;
};

const GlobalProvider = ({children}: PropsWithChildren) => {
  const variables = useFunction();

  return (
    <GLobalContext.Provider value={{...variables}}>
      {children}
    </GLobalContext.Provider>
  );
};

export default GlobalProvider;

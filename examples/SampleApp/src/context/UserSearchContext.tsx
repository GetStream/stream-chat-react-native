import React, { useContext } from 'react';

import type { PaginatedUsers } from '../hooks/usePaginatedUsers';
import { usePaginatedUsers } from '../hooks/usePaginatedUsers';

export type UserSearchContextValue = PaginatedUsers;

export const UserSearchContext = React.createContext({} as UserSearchContextValue);

export const UserSearchProvider = (
  props: React.PropsWithChildren<{ value?: UserSearchContextValue }>,
) => {
  const { children, value } = props;
  const paginatedUsers = usePaginatedUsers();

  const userSearchContext = { ...paginatedUsers, ...value };
  return (
    <UserSearchContext.Provider value={userSearchContext as UserSearchContextValue}>
      {children}
    </UserSearchContext.Provider>
  );
};

export const useUserSearchContext = () =>
  useContext(UserSearchContext) as unknown as UserSearchContextValue;

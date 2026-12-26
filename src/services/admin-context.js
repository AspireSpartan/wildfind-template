import { createContext, useContext } from "react";

export const AdminContext = createContext(null);

// The signed-in admin: { id, name, role }. Only available inside RequireAdmin.
export const useAdmin = () => useContext(AdminContext);

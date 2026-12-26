import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import PropTypes from "prop-types";
import { ROUTES } from "../routes";
import { getAdmin } from "../services/account";
import { AdminContext } from "../services/admin-context";
import { apiEvents } from "../services/api";

const RequireAdmin = ({ children }) => {
  const [admin, setAdmin] = useState(undefined); // undefined while checking, null when not an admin

  useEffect(() => {
    let isActive = true;
    const handleSignedOut = () => setAdmin(null);
    apiEvents.addEventListener("signed-out", handleSignedOut);
    getAdmin()
      .catch(() => null)
      .then((result) => {
        if (isActive) setAdmin(result);
      });
    return () => {
      isActive = false;
      apiEvents.removeEventListener("signed-out", handleSignedOut);
    };
  }, []);

  if (admin === undefined) return <p>Loading...</p>;
  if (admin === null) return <Navigate to={ROUTES.login} replace />;
  return <AdminContext.Provider value={admin}>{children}</AdminContext.Provider>;
};

RequireAdmin.propTypes = {
  children: PropTypes.node.isRequired,
};

export default RequireAdmin;

import { Link } from "react-router-dom";
import { ROUTES } from "../../routes";

const NotFoundPage = () => (
  <div>
    <h1>Error404:Page not found</h1>
    <Link to={ROUTES.landing}>BACK TO HOME PAGE</Link>
  </div>
);

export default NotFoundPage;

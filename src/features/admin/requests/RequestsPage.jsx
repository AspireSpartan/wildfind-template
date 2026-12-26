import ErrorMessage from "../../../components/ErrorMessage/ErrorMessage";
import { useList } from "../../../hooks/useList";
import { LISTS } from "../../../services/lists";
import RequestCard from "./RequestCard";
import styles from "./RequestsPage.module.css";

// Every open request, newest first.
const RequestsPage = () => {
  const { items: requests, error, loading } = useList(LISTS.requests);

  const renderRequests = () => {
    if (loading) return <p>Loading...</p>;
    if (error) {
      return <ErrorMessage>Failed to fetch retrieval requests. Please try again.</ErrorMessage>;
    }
    if (requests.length === 0) return <ErrorMessage>No retrieval requests found.</ErrorMessage>;
    return (
      <div className={styles.list}>
        {requests.map((request) => (
          <RequestCard key={request.id} request={request} />
        ))}
      </div>
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <h1>Retrieval Request</h1>
        {renderRequests()}
      </div>
    </div>
  );
};

export default RequestsPage;

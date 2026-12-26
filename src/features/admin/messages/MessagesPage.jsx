import ErrorMessage from "../../../components/ErrorMessage/ErrorMessage";
import { useList } from "../../../hooks/useList";
import { LISTS } from "../../../services/lists";
import { deleteMessage } from "../../../services/messages";
import styles from "./MessagesPage.module.css";

// What visitors sent from the contact page, newest first.
const MessagesPage = () => {
  const { items: messages, error, loading } = useList(LISTS.messages);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this message? This can't be undone.")) return;
    try {
      await deleteMessage(id);
    } catch (err) {
      console.error("Error deleting message:", err);
      alert("Failed to delete the message. Please try again.");
    }
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Messages</h1>
      {loading && <p>Loading...</p>}
      {error && <ErrorMessage>Failed to load the messages. Please try again.</ErrorMessage>}
      {!loading && !error && messages.length === 0 && <p>No messages yet.</p>}
      {messages.map((message) => (
        <article key={message.id} className={styles.message}>
          <h2 className={styles.subject}>{message.subject}</h2>
          <p className={styles.sender}>
            {message.name} ({message.email}), {new Date(message.createdAt).toLocaleString()}
          </p>
          <p className={styles.text}>{message.message}</p>
          <div className={styles.actions}>
            <a
              className={styles.reply}
              href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
            >
              Reply by email
            </a>
            <button type="button" className={styles.delete} onClick={() => handleDelete(message.id)}>
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
};

export default MessagesPage;

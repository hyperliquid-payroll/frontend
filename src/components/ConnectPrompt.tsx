interface ConnectPromptProps {
  title: string;
  message: string;
}

/** The card every wallet-gated page shows in place of its real content
 * when no wallet is connected yet. */
export function ConnectPrompt({ title, message }: ConnectPromptProps) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <p className="muted">{message}</p>
    </div>
  );
}

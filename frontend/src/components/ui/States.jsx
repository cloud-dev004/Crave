/**
 * CRAVE — EmptyState & ErrorState UI components
 */
import './States.css';

export function EmptyState({ icon = '🍽️', title = 'Nothing here', description, action }) {
  return (
    <div className="state-container" role="status">
      <div className="state-icon">{icon}</div>
      <h3 className="state-title">{title}</h3>
      {description && <p className="state-description">{description}</p>}
      {action && action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-container state-error" role="alert">
      <div className="state-icon">⚠️</div>
      <h3 className="state-title">Something went wrong</h3>
      <p className="state-description">{message || 'Unable to load content. Please try again.'}</p>
      {onRetry && (
        <button className="btn btn-secondary btn-sm" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}

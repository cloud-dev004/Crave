/**
 * CRAVE — Food Card Skeleton (Loading State)
 */
import './LoadingSkeleton.css';

function CardSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-img" />
      <div className="skeleton-body">
        <div className="skeleton skeleton-name" />
        <div className="skeleton-row">
          <div className="skeleton skeleton-price" />
          <div className="skeleton skeleton-time" />
        </div>
        <div className="skeleton skeleton-btn" />
      </div>
    </div>
  );
}

export default function LoadingSkeleton({ count = 8 }) {
  return (
    <div className="skeleton-grid" role="status" aria-label="Loading menu items">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

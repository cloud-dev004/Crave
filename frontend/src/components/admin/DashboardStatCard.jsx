export default function DashboardStatCard({ title, value, loading, icon, trend }) {
  return (
    <div className="surface p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-secondary font-medium text-sm">{title}</span>
        {icon && <span className="text-muted" aria-hidden="true">{icon}</span>}
      </div>
      
      {loading ? (
        <div className="skeleton" style={{ height: '32px', width: '60px', borderRadius: '4px' }} />
      ) : (
        <div className="flex items-end gap-2">
          <span className="font-bold text-primary" style={{ fontSize: '1.75rem', lineHeight: 1 }}>{value}</span>
          {trend && (
            <span className={`text-sm ${trend.startsWith('+') ? 'text-green' : 'text-red'}`}>
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

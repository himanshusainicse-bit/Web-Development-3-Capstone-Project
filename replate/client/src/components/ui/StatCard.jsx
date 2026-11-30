export default function StatCard({ icon: Icon, label, value, color = 'primary', trend }) {
  const colorMap = {
    primary:  { bg: 'bg-primary-50',  icon: 'text-primary-600',  border: 'border-primary-100' },
    orange:   { bg: 'bg-orange-50',   icon: 'text-orange-600',   border: 'border-orange-100' },
    blue:     { bg: 'bg-blue-50',     icon: 'text-blue-600',     border: 'border-blue-100' },
    purple:   { bg: 'bg-purple-50',   icon: 'text-purple-600',   border: 'border-purple-100' },
    red:      { bg: 'bg-red-50',      icon: 'text-red-600',      border: 'border-red-100' },
  };
  const c = colorMap[color] || colorMap.primary;

  return (
    <div className={`card p-5 border ${c.border}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value ?? '—'}</p>
          {trend && <p className="text-xs text-gray-400 mt-1">{trend}</p>}
        </div>
        <div className={`${c.bg} rounded-xl p-3`}>
          <Icon className={`w-6 h-6 ${c.icon}`} />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold leading-tight tracking-tight text-gray-900 dark:text-white">Dashboard</h1>
      </header>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
            { title: 'Total Sales', value: '$12,345', color: 'from-blue-500 to-cyan-500' },
            { title: 'Orders', value: '156', color: 'from-purple-500 to-pink-500' },
            { title: 'Low Stock', value: '4', color: 'from-orange-500 to-red-500' },
            { title: 'Active Users', value: '12', color: 'from-green-500 to-emerald-500' }
        ].map((card) => (
            <div key={card.title} className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${card.color} p-6 shadow-lg`}>
                <dt className="truncate text-sm font-medium text-white/80">{card.title}</dt>
                <dd className="mt-2 text-3xl font-semibold text-white">{card.value}</dd>
            </div>
        ))}
      </div>
      {/* Recent Activity or Chart Placeholder */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-950">
          <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white">Recent Activity</h3>
          <div className="mt-4 h-64 w-full rounded-lg bg-gray-100 dark:bg-gray-900 flex items-center justify-center text-gray-500">
              Activity Chart Placeholder
          </div>
      </div>
    </div>
  );
}

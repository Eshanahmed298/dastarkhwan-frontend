import { useLive } from '../../hooks/useLive.js';
import { api } from '../../lib/api.js';
import { clock, rs, STATUS_LABEL } from '../../lib/format.js';

export default function AdminOverview() {
  const stats = useLive(api.staff.overview, ['orders']);
  const orders = useLive(api.staff.orders, ['orders']);

  if (stats.loading) return <p className="state">Loading...</p>;
  if (!stats.data) return <p className="state err">{stats.error?.message ?? 'Could not load the overview'}</p>;

  const { ordersToday, revenueToday, averageOrder, openNow, pendingApproval, bestSellers } = stats.data;
  const maxQty = bestSellers[0]?.qty || 1;
  const recent = (orders.data ?? []).slice(0, 10);

  return (
    <>
      <div className="tiles">
        <div className="tile">
          <span>Orders today</span>
          <b>{ordersToday}</b>
        </div>
        <div className="tile">
          <span>Revenue today</span>
          <b>{rs(revenueToday)}</b>
        </div>
        <div className="tile">
          <span>Average order</span>
          <b>{rs(averageOrder)}</b>
        </div>
        <div className="tile">
          <span>Awaiting approval</span>
          <b>{pendingApproval}</b>
        </div>
        <div className="tile">
          <span>In the kitchen</span>
          <b>{openNow}</b>
        </div>
      </div>

      <div className="two">
        <div>
          <h3>Best sellers today</h3>
          {bestSellers.length === 0 ? (
            <p className="muted">No orders yet today.</p>
          ) : (
            <ul className="bars">
              {bestSellers.map((d) => (
                <li key={d.name}>
                  <span>{d.name}</span>
                  <b>{d.qty}</b>
                  <div className="bar">
                    <i style={{ width: `${Math.round((d.qty / maxQty) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3>Latest orders</h3>
          {recent.length === 0 ? (
            <p className="muted">No orders yet.</p>
          ) : (
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Table</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((o) => (
                    <tr key={o.id}>
                      <td>#{o.id}</td>
                      <td>{o.table}</td>
                      <td>{o.items.reduce((sum, i) => sum + i.qty, 0)}</td>
                      <td>{rs(o.total)}</td>
                      <td>
                        <span className={`pill ${o.status}`}>{STATUS_LABEL[o.status]}</span>
                      </td>
                      <td>{clock(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

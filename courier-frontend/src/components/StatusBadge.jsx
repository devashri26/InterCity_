const classMap = {
  BOOKED: 'badge-booked',
  PICKED_UP: 'badge-picked',
  IN_TRANSIT: 'badge-transit',
  OUT_FOR_DELIVERY: 'badge-out',
  DELIVERED: 'badge-delivered',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge ${classMap[status] || 'badge-booked'}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}

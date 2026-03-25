import { FaBox, FaTruck, FaCheckCircle } from 'react-icons/fa';

const classMap = {
  BOOKED: 'badge-booked',
  PICKED_UP: 'badge-picked',
  IN_TRANSIT: 'badge-transit',
  OUT_FOR_DELIVERY: 'badge-out',
  DELIVERED: 'badge-delivered',
};

const statusIcons = {
  BOOKED: <FaBox />,
  PICKED_UP: <FaTruck />,
  IN_TRANSIT: <FaTruck />,
  OUT_FOR_DELIVERY: <FaTruck />,
  DELIVERED: <FaCheckCircle />,
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge ${classMap[status] || 'badge-booked'}`}>
      {statusIcons[status] || status?.replace(/_/g, ' ')}
    </span>
  );
}

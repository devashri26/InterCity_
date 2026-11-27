import { Package, Truck, CheckCircle2, AlertTriangle, CalendarClock, RotateCcw, Clock } from 'lucide-react';

const classMap = {
  BOOKED: 'badge-booked',
  PICKED_UP: 'badge-picked',
  IN_TRANSIT: 'badge-transit',
  OUT_FOR_DELIVERY: 'badge-out',
  DELIVERED: 'badge-delivered',
  FAILED_ATTEMPT: 'badge-failed',
  RESCHEDULED: 'badge-rescheduled',
  RETURNED_TO_ORIGIN: 'badge-failed',
};

const statusIcons = {
  BOOKED: <Package size={13} />,
  PICKED_UP: <Clock size={13} />,
  IN_TRANSIT: <Truck size={13} />,
  OUT_FOR_DELIVERY: <Truck size={13} />,
  DELIVERED: <CheckCircle2 size={13} />,
  FAILED_ATTEMPT: <AlertTriangle size={13} />,
  RESCHEDULED: <CalendarClock size={13} />,
  RETURNED_TO_ORIGIN: <RotateCcw size={13} />,
};

const labels = {
  BOOKED: 'Booked',
  PICKED_UP: 'Picked Up',
  IN_TRANSIT: 'In Transit',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  FAILED_ATTEMPT: 'Failed Attempt',
  RESCHEDULED: 'Rescheduled',
  RETURNED_TO_ORIGIN: 'Returned to Origin'
};

export default function StatusBadge({ status }) {
  const normStatus = status?.toUpperCase() || 'BOOKED';
  return (
    <span className={`badge ${classMap[normStatus] || 'badge-booked'}`}>
      {statusIcons[normStatus] || <Package size={13} />}
      <span>{labels[normStatus] || normStatus.replace(/_/g, ' ')}</span>
    </span>
  );
}

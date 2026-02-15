export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDateTime = (dateString) => {
  return `${formatDate(dateString)} at ${formatTime(dateString)}`;
};

export const isEventPast = (dateString) => {
  return new Date(dateString) < new Date();
};

export const daysUntilEvent = (dateString) => {
  const eventDate = new Date(dateString);
  const today = new Date();
  const diffTime = eventDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const getEventStatus = (dateString) => {
  const days = daysUntilEvent(dateString);
  
  if (days < 0) {
    return 'past';
  } else if (days === 0) {
    return 'today';
  } else if (days <= 7) {
    return 'soon';
  } else {
    return 'upcoming';
  }
};

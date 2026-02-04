import { format, formatDistance, parseISO, isValid } from 'date-fns';

export const formatDate = (date) => {
    if (!date) return '';
    const parsed = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(parsed)) return '';
    return format(parsed, 'MMMM d, yyyy');
};

export const formatShortDate = (date) => {
    if (!date) return '';
    const parsed = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(parsed)) return '';
    return format(parsed, 'MMM d, yyyy');
};

export const formatDateTime = (date) => {
    if (!date) return '';
    const parsed = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(parsed)) return '';
    return format(parsed, 'MMM d, yyyy h:mm a');
};

export const formatTime = (date) => {
    if (!date) return '';
    const parsed = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(parsed)) return '';
    return format(parsed, 'h:mm a');
};

export const formatRelativeTime = (date) => {
    if (!date) return '';
    const parsed = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(parsed)) return '';
    return formatDistance(parsed, new Date(), { addSuffix: true });
};

export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0
    }).format(amount);
};

export const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(num);
};

export const truncateText = (text, maxLength = 100) => {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
};

export const getInitials = (name) => {
    if (!name) return '';
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
};

export const categoryColors = {
    concert: { bg: '#FEF3C7', text: '#D97706' },
    conference: { bg: '#DBEAFE', text: '#2563EB' },
    workshop: { bg: '#D1FAE5', text: '#059669' },
    sports: { bg: '#FEE2E2', text: '#DC2626' },
    theater: { bg: '#EDE9FE', text: '#7C3AED' },
    festival: { bg: '#FCE7F3', text: '#DB2777' },
    meetup: { bg: '#E0E7FF', text: '#4F46E5' },
    other: { bg: '#F3F4F6', text: '#6B7280' }
};

export const getCategoryColor = (category) => {
    return categoryColors[category] || categoryColors.other;
};

export const statusColors = {
    confirmed: 'success',
    pending: 'warning',
    cancelled: 'error',
    completed: 'primary',
    refunded: 'warning'
};

export const getStatusColor = (status) => {
    return statusColors[status] || 'primary';
};

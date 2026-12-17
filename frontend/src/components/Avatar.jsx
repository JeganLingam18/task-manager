const colors = ['bg-indigo-100 text-indigo-700', 'bg-pink-100 text-pink-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700'];

// Circle with initials, e.g. "Arun Kumar" -> "AK"
export default function Avatar({ name = '', id = 0, size = 'h-8 w-8 text-xs' }) {
  const initials = name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  return (
    <span
      title={name}
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${size} ${colors[id % colors.length]}`}
    >
      {initials}
    </span>
  );
}
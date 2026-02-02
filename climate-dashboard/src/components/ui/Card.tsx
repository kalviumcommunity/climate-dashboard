interface CardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subValue?: string;
  color?: string; // e.g., "text-blue-400"
}

export default function Card({
  icon,
  label,
  value,
  subValue,
  color = "text-accent",
}: CardProps) {
  return (
    <div className="glass p-6 rounded-2xl flex items-center card-hover">
      <div className={`p-4 rounded-xl bg-white/5 ${color}`}>
        {icon}
      </div>
      <div className="ml-5">
        <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-3xl font-bold mt-1 text-white">{value}</p>
        {subValue && <p className="text-xs text-gray-400 mt-1">{subValue}</p>}
      </div>
    </div>
  );
}

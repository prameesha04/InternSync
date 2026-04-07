const GlassCard = ({ children, className = "" }) => {
  return <div className={`glass rounded-2xl p-6 shadow-glass ${className}`}>{children}</div>;
};

export default GlassCard;

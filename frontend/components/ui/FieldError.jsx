export default function FieldError({ children }) {
  if (!children) return null;
  return <p className="mt-1.5 text-[13px] text-primary">{children}</p>;
}

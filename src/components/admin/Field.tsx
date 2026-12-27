import type { ReactNode } from "react";
import styles from "./Admin.module.css";

export function Field({
  label,
  children,
  wide,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={wide ? `${styles.field} ${styles.span2}` : styles.field}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export const inputClass = styles.input;

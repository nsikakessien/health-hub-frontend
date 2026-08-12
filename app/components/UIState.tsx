"use client";

import { Loader2, FolderOpen, AlertCircle } from "lucide-react";
import { ReactNode } from "react";

// --- 1. Button Loading Overlay/Spinner Component ---
interface LoadingButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading: boolean;
  loadingText?: string;
  children: ReactNode;
}

export function LoadingButton({
  isLoading,
  loadingText = "Processing...",
  children,
  className = "",
  disabled,
  ...props
}: LoadingButtonProps) {
  return (
    <button
      {...props}
      disabled={isLoading || disabled}
      className={`relative flex items-center justify-center gap-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-current" />
          <span>{loadingText}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

// --- 2. Skeleton Loader for List Records ---
export function RecordSkeleton() {
  return (
    <div className="p-4 rounded-xl border border-slate-800/80 bg-slate-950/40 flex justify-between items-center animate-pulse">
      <div className="flex items-center gap-3 w-2/3">
        <div className="w-9 h-9 bg-slate-800 rounded-lg flex-shrink-0" />
        <div className="space-y-2 w-full">
          <div className="h-3 bg-slate-800 rounded w-1/2" />
          <div className="h-2.5 bg-slate-800/60 rounded w-3/4" />
        </div>
      </div>
      <div className="w-16 h-5 bg-slate-800 rounded-full" />
    </div>
  );
}

export function RecordSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <RecordSkeleton key={i} />
      ))}
    </div>
  );
}

// --- 3. Empty State Component ---
interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <div className="p-8 text-center bg-slate-950/40 border border-slate-800/80 border-dashed rounded-2xl flex flex-col items-center justify-center min-h-[260px]">
      <div className="p-3 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 mb-3 shadow-inner">
        {icon || <FolderOpen className="w-6 h-6 text-slate-500" />}
      </div>
      <h3 className="text-xs font-bold text-slate-200">{title}</h3>
      <p className="text-[11px] text-slate-500 max-w-xs mt-1 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-4 px-3.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-semibold text-xs rounded-lg transition"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

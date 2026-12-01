"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { SERVICE_CATEGORIES, type ServiceCategory } from "@/data/navigation";
import { Badge } from "@/components/ui/badge";

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  serviceCategories?: ServiceCategory[];
}

export const MegaMenu: React.FC<MegaMenuProps> = ({
  isOpen,
  onClose,
  onMouseEnter,
  onMouseLeave,
  serviceCategories = SERVICE_CATEGORIES,
}) => {
  const menuRef = React.useRef<HTMLDivElement>(null);

  // Close on Escape key or outside click
  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        !(e.target as HTMLElement)?.closest('[aria-controls="services-mega-menu"]')
      ) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      id="services-mega-menu"
      role="region"
      aria-label="Services navigation menu"
      className="absolute top-full left-1/2 -translate-x-1/2 pt-3 z-50 w-[840px] max-w-[calc(100vw-32px)] animate-in fade-in slide-in-from-top-1 duration-150"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Floating Glass Card */}
      <div className="relative rounded-2xl bg-[#0A0D12]/98 backdrop-blur-2xl border border-white/[0.12] shadow-[0_24px_64px_rgba(0,0,0,0.85),0_0_24px_rgba(12,192,253,0.06)] p-6 overflow-hidden">
        {/* Overhead specular edge highlight */}
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/40 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* 3 Strategic Categories Grid */}
        <div className="grid grid-cols-3 gap-6">
          {serviceCategories.map((cat, idx) => (
            <div key={cat.category} className="space-y-3.5">
              {/* Category Header */}
              <div className="flex items-center gap-2 pb-2.5 border-b border-white/[0.08]">
                <span className="font-mono text-xs text-cyan font-bold tracking-wider">
                  0{idx + 1}
                </span>
                <span className="font-mono text-xs font-semibold text-secondary-text uppercase tracking-wider truncate">
                  {cat.category}
                </span>
              </div>

              {/* Service Items */}
              <ul className="space-y-1.5">
                {cat.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="group block p-2.5 rounded-lg transition-all hover:bg-white/[0.06] hover:border-cyan/30 border border-transparent"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-sm font-semibold text-primary-text group-hover:text-cyan transition-colors">
                          {item.title}
                        </span>
                        {item.badge && (
                          <Badge variant="cyan" size="sm" className="text-[10px] px-1.5 py-0 h-4">
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                      <p className="font-body text-xs text-secondary-text/75 leading-tight line-clamp-1 mt-0.5 group-hover:text-secondary-text transition-colors">
                        {item.description}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Compact Bottom Action Bar */}
        <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
          <Link
            href="/services"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 font-display text-xs font-semibold text-cyan hover:text-cyan-hover transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan" />
            <span>Explore All 11 Capabilities</span>
            <ArrowRight className="w-3 h-3" />
          </Link>

          <Link
            href="/contact"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg liquid-glass-subtle text-xs font-medium text-primary-text hover:text-cyan hover:border-cyan/40 transition-all border border-white/[0.08]"
          >
            <span>Discuss Your Project</span>
            <ArrowRight className="w-3 h-3 text-cyan" />
          </Link>
        </div>
      </div>
    </div>
  );
};

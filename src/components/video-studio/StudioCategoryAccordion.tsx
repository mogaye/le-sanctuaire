import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface StudioCategoryBarProps {
  id: string;
  title: string;
  summary?: string;
  icon: React.ComponentType<{ className?: string }>;
  isOpen: boolean;
  onToggle: () => void;
  testId?: string;
  children: React.ReactNode;
}

/**
 * Barre de catégorie dépliable exclusive :
 * - Fermée par défaut (pilotée par un état `string | null` côté parent)
 * - Un titre explicite indiquant immédiatement ce que fait la catégorie
 * - Un résumé court sur 1 ligne sans pastilles superflues
 */
export const StudioCategoryBar: React.FC<StudioCategoryBarProps> = ({
  id,
  title,
  summary,
  icon: Icon,
  isOpen,
  onToggle,
  testId,
  children,
}) => {
  const panelId = `studio-category-panel-${id}`;
  const headerId = `studio-category-header-${id}`;

  return (
    <div
      data-testid={testId ? `${testId}-container` : `studio-category-${id}`}
      className={`rounded-2xl border transition-colors duration-150 ${
        isOpen
          ? 'bg-white/95 border-[#2563EB]/45 shadow-sm'
          : 'bg-[#F4F2EC] border-[#CECBC2] hover:bg-white/85 hover:border-[#3B82F6]/45'
      }`}
    >
      <button
        id={headerId}
        type="button"
        data-testid={testId || `studio-category-toggle-${id}`}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="w-full min-h-[48px] px-3 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
      >
        <span className="flex items-center gap-2.5 min-w-0 flex-1">
          <span
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-150 ${
              isOpen
                ? 'studio-pill-mint text-white'
                : 'bg-[#EAE8E1] text-[#1D4ED8]'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-bold text-[#1F2421] leading-snug">
              {title}
            </span>
            {summary && (
              <span className="block text-[10.5px] font-medium text-[#565C58] leading-snug mt-0.5 truncate">
                {summary}
              </span>
            )}
          </span>
        </span>

        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#1D4ED8]' : 'text-[#565C58]'
          }`}
        />
      </button>

      {isOpen && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={headerId}
          className="px-3 pb-3 pt-2.5 border-t border-[#E4E1D8] space-y-3"
        >
          {children}
        </div>
      )}
    </div>
  );
};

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
      className="border-b border-[#2b2e35]/70 last:border-b-0 bg-transparent transition-colors duration-150"
    >
      <button
        id={headerId}
        type="button"
        data-testid={testId || `studio-category-toggle-${id}`}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="w-full min-h-[44px] px-0.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer bg-transparent hover:bg-white/[0.03] rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#df5343]"
      >
        <span className="flex items-center gap-2.5 min-w-0 flex-1">
          <Icon
            className={`w-4 h-4 shrink-0 transition-colors duration-150 ${
              isOpen ? 'text-[#df5343]' : 'text-[#8e95a2]'
            }`}
          />

          <span className="min-w-0 flex-1">
            <span
              className={`block text-[12px] font-semibold leading-snug ${
                isOpen ? 'text-white' : 'text-[#e2e5eb]'
              }`}
            >
              {title}
            </span>
            {summary && (
              <span className="block text-[10.5px] font-normal text-[#8e95a2] leading-snug mt-0.5 truncate">
                {summary}
              </span>
            )}
          </span>
        </span>

        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#df5343]' : 'text-[#7a808d]'
          }`}
        />
      </button>

      {isOpen && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={headerId}
          className="pb-3.5 pt-1.5 space-y-2.5 bg-transparent"
        >
          {children}
        </div>
      )}
    </div>
  );
};

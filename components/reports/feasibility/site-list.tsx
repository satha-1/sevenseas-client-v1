import React from "react";
import type { Site } from "@/types/Site";

interface SiteListProps {
  sites: Site[];
  selectedSiteId: string | null;
  onSelect: (siteId: string) => void;
}

export const SiteList: React.FC<SiteListProps> = ({ sites, selectedSiteId, onSelect }) => {
  return (
    <div className="bg-white rounded-xl border p-6 w-80 min-h-[400px] max-h-[600px] overflow-y-auto">
      <h3 className="font-semibold text-lg mb-1">Select Site</h3>
      <p className="text-sm text-muted-foreground mb-4">Choose a site to analyze feasibility</p>
      <ul className="space-y-2">
        {sites.map(site => (
          <li
            key={site.id}
            className={`rounded-lg px-3 py-2 cursor-pointer border transition-colors ${selectedSiteId === site.id ? "border-primary bg-muted" : "border-transparent hover:bg-accent"}`}
            onClick={() => onSelect(site.id)}
          >
            <div className="font-medium text-base leading-tight">{site.name}</div>
            <div className="text-xs text-muted-foreground">{site.city}</div>
            <div className="text-xs text-muted-foreground">{site.size} perch • {site.totalLots} lots</div>
          </li>
        ))}
      </ul>
    </div>
  );
};

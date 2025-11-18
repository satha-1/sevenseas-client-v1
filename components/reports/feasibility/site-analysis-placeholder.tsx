import React from "react";

export const SiteAnalysisPlaceholder: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full w-full text-center text-muted-foreground">
    <div className="text-5xl mb-4">🧮</div>
    <h2 className="text-xl font-semibold mb-2">Select a Site</h2>
    <p>Choose a site from the list to view and edit its project feasibility analysis</p>
  </div>
);

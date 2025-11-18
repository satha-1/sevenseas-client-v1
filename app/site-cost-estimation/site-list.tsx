import { useSites } from '@/hooks/use-sites'
import { Site } from '@/types/Site';
import React from 'react'

interface  SiteProps {
    setSelectedSite: (site: Site | null) => void;
    selectedSite: Site | null;
    searchTerm: string;
}

const SiteList = ({ setSelectedSite, selectedSite, searchTerm }: SiteProps) => {
      const { sites, isLoading, isError, refresh } = useSites({
    refreshInterval: 60000,
  })

  // Filter sites based on search term
  const filteredSites = sites.filter((site) =>
    site.name.toLowerCase().includes(searchTerm.toLowerCase())
  )


  return (

    <div>

 <div className='w-full'>


            {
              isLoading ? (
                <div>Loading...</div>
              ) : isError ? (
                <div>Error loading sites.</div>
              ) : (
                <div>
                  {filteredSites.map((site) => (
                    <div key={site.id} className={`mb-4 p-3 sm:p-4 border rounded-lg bg-white shadow cursor-pointer transition-all hover:shadow-md ${selectedSite?.id === site.id ? 'ring-2 ring-blue-500' : ''}`} onClick={() => { setSelectedSite(site) }}>
                      <h2 className="text-lg sm:text-xl font-semibold mb-2">{site.name}</h2>
                      <div className="space-y-1">
                        <p className="text-sm sm:text-base text-gray-600">Location: {site.name}</p>
                        <p className="text-sm sm:text-base text-gray-600">Size: {site.size} sq ft</p>
                        <p className="text-sm sm:text-base text-gray-600">Estimated Cost: LKR {site.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )
            }

          </div>

    </div>
  )
}

export default SiteList
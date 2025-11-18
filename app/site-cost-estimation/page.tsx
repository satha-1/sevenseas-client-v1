'use client'
import AddDevelopmentCosts from '@/components/sites/add-development-costs'
import { useSites } from '@/hooks/use-sites'
import React, { useEffect, useState, useMemo } from 'react'
import SiteList from './site-list'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Site } from '@/types/Site'
import { Search, Plus } from 'lucide-react'
import Link from 'next/link'

const page = () => {
  const { updateSite } = useSites()
  const [selectedSite, setSelectedSite] = useState<Site | null>(null)
  const [developmentCosts, setDevelopmentCosts] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    if (selectedSite && selectedSite.developmentCost) {
      setDevelopmentCosts(selectedSite.developmentCost)
    } else {
      setDevelopmentCosts([])
    }
  }, [selectedSite])

  async function handleClick() {
    try {

      
      

      if (selectedSite) {

        

        selectedSite.developmentCost = developmentCosts;

        
        console.log(selectedSite);
        

       const site =  await updateSite(selectedSite.id, selectedSite)


        console.log("Site updated successfully:", site);

        setSelectedSite(null);
        setDevelopmentCosts([]);


      }

    } catch (err) {

      console.error("Error updating site:", err);

    }

  }





  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur-sm">
          <div className="flex h-16 items-center justify-between px-6">
            <div className="flex items-center gap-4">
              {/* <div className="flex items-center">
                <h1 className="text-xl font-semibold">Site Cost Estimation</h1>
              </div> */}
            </div>
            <div className="flex items-center gap-4">
              <div className="relative w-full max-w-[280px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search sites..."
                  className="w-full pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Link href="/sites">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  New Site
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container py-8">
            <div className="mb-8">
              <h2 className="text-3xl font-bold tracking-tight mb-2">Site Cost Estimation</h2>
              <p className="text-muted-foreground text-lg">Manage and estimate development costs for your sites</p>
            </div>

            <div className='flex flex-col lg:flex-row w-full gap-3 lg:gap-x-5'>
              <div className='flex-1 lg:flex-[1] max-h-[calc(100vh-150px)] lg:max-h-[calc(100vh-150px)] overflow-y-auto p-3 bg-background rounded-lg border'>

                <SiteList setSelectedSite={setSelectedSite} selectedSite={selectedSite} searchTerm={searchTerm}/>
              </div>
              <div className='flex-1 lg:flex-[2]'>
                <AddDevelopmentCosts
                selectedSite={selectedSite}
                  developmentCosts={developmentCosts}
                  setDevelopmentCosts={setDevelopmentCosts}
                />
                <div className='mt-5 flex justify-center lg:justify-start'>
                  <Button onClick={handleClick} className='w-full sm:w-auto'>Update Costs</Button>
                </div>
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default page
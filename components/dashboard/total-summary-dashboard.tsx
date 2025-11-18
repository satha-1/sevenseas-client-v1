'use client'
import React from 'react'
import AmountCard from './amount-card'
import { CgFlag } from "react-icons/cg";
import { BsFillHouseDoorFill } from "react-icons/bs";
import { LuLandPlot } from "react-icons/lu";
import { MdOutlineAttachMoney } from 'react-icons/md';
import StaticsCard from './statics-card';
import TotalSummaryTable from './total-summary-table';
import { useTotalSummary } from '@/hooks/use-total-summary';

const TotalSummaryDashboard = () => {
  const { 
    data, 
    totalProjects, 
    totalLots, 
    totalPurchases, 
    totalSales, 
   agreements, 
    isLoading, 
    isError 
  } = useTotalSummary()

  // Helper function to format numbers
  const formatNumber = (num: number) => {
    return Math.round(num)
  }

  if (isLoading) {
    return (
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex flex-col min-h-screen">
        <div className="flex items-center justify-center h-64 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200/50">
          <div className="text-lg text-slate-600 animate-pulse">Loading total summary...</div>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 flex flex-col min-h-screen">
        <div className="flex items-center justify-center h-64 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-red-200/50">
          <div className="text-lg text-red-600">Error loading total summary. Please try again.</div>
        </div>
      </div>
    )
  }
  return (
    <div className='bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex flex-col min-h-screen space-y-8'>

        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
           
           <StaticsCard
                value={totalProjects}
                label="Total Projects"
                icon={CgFlag}
            />

            <StaticsCard
                value={totalLots}
                label="Total Lots"
                icon={BsFillHouseDoorFill}
            />

            
            <StaticsCard
                value={formatNumber(totalPurchases)}
                label="Total Perches"
                icon={LuLandPlot}
            />

            <AmountCard
                amount={totalSales}
                topic="Total Sales Value"
                icon={MdOutlineAttachMoney}
            />
        </div>
        <div className='mt-6'>
            <TotalSummaryTable agreements={agreements} />
        </div>




    </div>
  )
}

export default TotalSummaryDashboard
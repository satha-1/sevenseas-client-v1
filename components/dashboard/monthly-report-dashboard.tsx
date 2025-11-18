'use client'
import { useMonthlyReport } from '@/hooks/use-monthly-report'
import { BsPeopleFill } from "react-icons/bs"
import { MdOutlineAttachMoney } from 'react-icons/md'
import AmountCard from './amount-card'
import MonthlyReportTable from './monthly-report-table'
import StaticsCard from './statics-card'
import SummaryCard from './summary-card'

const MonthlyReportDashboard = () => {
  const { data, records, isLoading, isError, filterData, filtersLoading } = useMonthlyReport()

  // Helper function to format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  // Helper function to format numbers
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
  }

  if (isLoading) {
    return (
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex flex-col min-h-screen">
        <div className="flex items-center justify-center h-64 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200/50">
          <div className="text-lg text-slate-600 animate-pulse">Loading monthly report...</div>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 flex flex-col min-h-screen">
        <div className="flex items-center justify-center h-64 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-red-200/50">
          <div className="text-lg text-red-600">Error loading monthly report. Please try again.</div>
        </div>
      </div>
    )
  }
  return (
    <div className='bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex flex-col min-h-screen space-y-8'>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
            <AmountCard
                amount={data?.totalSalesOfTheMonth || 0}
                topic="Total Sales Value"
                icon={MdOutlineAttachMoney}
            />

            <AmountCard
                amount={data?.receivedPaymentsOfTheMonth || 0}
                topic="Received"
                icon={MdOutlineAttachMoney}
            />

            <AmountCard
                amount={data?.pendingPaymentsOfTheMonth || 0}
                topic="To Receive"
                icon={MdOutlineAttachMoney}
            />

            <StaticsCard
                value={data?.NoOfBuyersOfTheMonth || 0}
                label="No of Buyers"
                icon={BsPeopleFill}
            />
        </div>
        
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
            <SummaryCard
                title="Block Summary"
                content={[
                    {
                        title: "Total Lots",
                        value: data?.allLotscount || 0
                    },
                    {
                        title: "Available Lots",
                        value: data?.availableLotsCount || 0
                    },
                    {
                        title: "Sold Blocks of This Month",
                        value: data?.SoldBlocksOfTheMonth || 0
                    },
                    {
                        title: "Reserved Blocks This Month",
                        value: data?.reservedBlocksOfTheMonth || 0
                    },
                     {
                        title: "New lots bought of this Month",
                        value: data?.newLotsOfMonth || 0
                    }
                ]}
            />

            <SummaryCard
                title="Perchase Summary"
                content={[{
                    title: "Total Perchases",
                    value: Math.round(data?.allPerchases || 0)
                },
                {
                    title: "Reserved Perchases of This Month",
                    value: Math.round(data?.reservedPerchasesOfTheMonth || 0)
                },
                {
                    title: "Perchases Sold This Month",
                    value: data?.perchasesSoldOfTheMonth || 0
                }
                ]}
            />

             <SummaryCard
                title="Average Pricing"
                content={[{
                    title: "Avg Price per Perchase in this month",
                    value: Math.round(data?.AvgSellingPricePerPerchase || 0)
                },
                {
                    title: "Avg Price per land in this month",
                    value: Math.round(data?.AvgSellingPricePerLot || 0)
                }
                ]}
            />
        </div>

        <div className='bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200/50 p-2 hover:shadow-2xl transition-all duration-500 hover:bg-white/90'>
            <MonthlyReportTable 
              records={records} 
              filterData={filterData}
              filtersLoading={filtersLoading}
            />
        </div>
    </div>
  )
}

export default MonthlyReportDashboard
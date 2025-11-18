'use client'
import React from 'react'
import AmountCard from './amount-card'
import MonthlyPaymentTable from './monthly-payment-table'
import { MdOutlineAttachMoney } from 'react-icons/md'
import { useMonthlyPayments } from '@/hooks/use-monthly-payments'

const MonthlyPaymentDashboard = () => {

    
  
  const {  filterData, filtersLoading  , payments, total, received, toReceive, isLoading, isError } = useMonthlyPayments()

  if (isLoading) {
    return (
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex flex-col min-h-screen">
        <div className="flex items-center justify-center h-64 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200/50">
          <div className="text-lg text-slate-600 animate-pulse">Loading monthly payments...</div>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 flex flex-col min-h-screen">
        <div className="flex items-center justify-center h-64 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-red-200/50">
          <div className="text-lg text-red-600">Error loading monthly payments. Please try again.</div>
        </div>
      </div>
    )
  }
  return (
    <div className='bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex flex-col min-h-screen space-y-8'>
<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
  <AmountCard
  icon={MdOutlineAttachMoney}
  amount={toReceive}
  topic="To Receive"
  startDate="01-10-2025"
  endDate="31-10-2025"
/>  

    <AmountCard
    icon={MdOutlineAttachMoney}
    amount={received}
    topic="Received"
    startDate="01-10-2025"
    endDate="31-10-2025"
/>

    <AmountCard
      icon={MdOutlineAttachMoney} 
    amount={total}
    topic="Total Amount"
    startDate="01-10-2025"
    endDate="31-10-2025"
/>

</div>

<div className='bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200/50 p-2 hover:shadow-2xl transition-all duration-500 hover:bg-white/90'>
  <MonthlyPaymentTable payments={payments} filterData={filterData} filtersLoading={filtersLoading} />
</div>


    </div>
  )
}

export default MonthlyPaymentDashboard

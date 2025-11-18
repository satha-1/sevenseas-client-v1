'use client'
import React from 'react'
import AnnualReportTable from './annual-report-table'
import { useAnnualReport, AnnualReportRecord } from '@/hooks/use-annual-report'

const AnnualReportDashboard = () => {
        const { 
            data: annualReportData, 
            isLoading, 
            error, 
            filterData, 
            filtersLoading 
        } = useAnnualReport()

        // Calculate current year monthly totals
        const currentYear = new Date().getFullYear()
        const currentYearData = annualReportData.filter((record: AnnualReportRecord) => record.year === currentYear)
        
        const monthlyTotals = {
            january: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.jannary, 0),
            february: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.february, 0),
            march: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.march, 0),
            april: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.april, 0),
            may: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.may, 0),
            june: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.june, 0),
            july: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.july, 0),
            august: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.august, 0),
            september: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.september, 0),
            october: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.october, 0),
            november: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.november, 0),
            december: currentYearData.reduce((sum: number, record: AnnualReportRecord) => sum + record.december, 0),
        }
        
        const yearlyTotal = Object.values(monthlyTotals).reduce((sum, month) => sum + month, 0)

  if (isLoading) {
    return (
      <div className='bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex items-center justify-center h-64 rounded-lg border border-slate-200'>
        <div className="text-lg text-slate-600 animate-pulse">Loading annual report...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className='bg-gradient-to-br from-red-50 to-red-100 p-6 flex items-center justify-center h-64 rounded-lg border border-red-200'>
        <div className="text-lg text-red-600">Error loading data: {error.message}</div>
      </div>
    )
  }

  return (
    <div className='bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex flex-col min-h-screen'>
        
        <AnnualReportTable 
            data={annualReportData}
            filterData={filterData}
            isLoading={isLoading}
            error={error}
            filtersLoading={filtersLoading}
        />
        
        <div className='bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200/50 p-8 mt-6 hover:shadow-2xl transition-all duration-500 hover:bg-white/90'>
          <h3 className='text-xl font-bold mb-8 text-center text-slate-800 tracking-tight'>Monthly Income Totals for {currentYear} (LKR)</h3>
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4'>
<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>January</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.january.toLocaleString()}</div>
</div>

<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>February</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.february.toLocaleString()}</div>
</div>

<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>March</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.march.toLocaleString()}</div>
</div>

<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>April</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.april.toLocaleString()}</div>
</div>

<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>May</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.may.toLocaleString()}</div>
</div>

<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>June</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.june.toLocaleString()}</div>
</div>

<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>July</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.july.toLocaleString()}</div>
</div>

<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>August</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.august.toLocaleString()}</div>
</div>

<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>September</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.september.toLocaleString()}</div>
</div>

<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>October</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.october.toLocaleString()}</div>
</div>

<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>November</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.november.toLocaleString()}</div>
</div>

<div className='group p-5 rounded-xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-100/80 hover:border-slate-300/80 hover:scale-105 transition-all duration-300 hover:shadow-lg min-h-[120px] flex flex-col justify-between'>
    <div className='text-sm font-medium text-slate-600 mb-3 group-hover:text-slate-800 transition-colors'>December</div>
    <div className='text-base font-bold text-slate-900 tracking-tight break-words leading-tight'>{monthlyTotals.december.toLocaleString()}</div>
</div>

<div className='group p-6 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border-2 border-slate-700 hover:from-slate-700 hover:to-slate-800 hover:scale-105 transition-all duration-300 hover:shadow-xl col-span-full sm:col-span-2 min-h-[140px] flex flex-col justify-between'>
    <div className='text-sm font-semibold text-slate-300 mb-3 group-hover:text-white transition-colors'>Total ({currentYear})</div>
    <div className='text-xl lg:text-2xl font-bold text-white tracking-tight break-words leading-tight'>{yearlyTotal.toLocaleString()}</div>
</div>
          </div>
        </div>
        
        </div>
  )
}

export default AnnualReportDashboard
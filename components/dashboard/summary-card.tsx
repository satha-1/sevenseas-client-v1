import React from 'react'
import { Card, CardContent, CardHeader } from '../ui/card'

interface SummaryCardProps {
    title: string;
    content: {
        title: string;
        value: number;
    }[]
}

const SummaryCard = ({ title, content }: SummaryCardProps) => {
  return (
    <div className='h-full w-full'>
        <Card className='group bg-white/80 backdrop-blur-sm shadow-xl border border-slate-200/60 hover:shadow-2xl hover:scale-105 hover:bg-white/90 transition-all duration-300 rounded-2xl overflow-hidden'>
            <CardHeader className='bg-gradient-to-r from-slate-100/80 to-slate-200/60 border-b border-slate-200/50 p-6 group-hover:from-slate-200/80 group-hover:to-slate-300/60 transition-all'>
                <div className='text-lg font-bold text-slate-800 tracking-tight'>{title}</div>
            </CardHeader>

            <CardContent className='p-6 space-y-4'>
                {content.map((item, index) => (
                    <div key={index} className='flex justify-between items-center py-3 border-b border-slate-100 last:border-0 group/item hover:bg-slate-50/50 rounded-lg px-2 transition-colors'>
                        <div className='text-slate-600 text-sm font-medium group-hover/item:text-slate-800 transition-colors flex-1 pr-4'>{item.title}</div>
                        <div className='font-bold text-base text-slate-900 tracking-tight min-w-fit'>{typeof item.value === 'number' ? item.value.toLocaleString() : item.value}</div>
                    </div>
                ))}
            </CardContent>
        </Card>
    </div>
  )
}

export default SummaryCard
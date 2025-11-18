import React from 'react'
import { Card } from '../ui/card'


interface AmountCardProps {
    icon?: React.ComponentType<{ className?: string }>
    amount: number
    topic: string
    startDate?: string
    endDate?: string
}
const AmountCard = ({ amount, topic, startDate, endDate , icon: Icon }: AmountCardProps) => {
    return (
        <Card className='group w-full h-full bg-white/80 backdrop-blur-sm flex flex-col p-6 shadow-xl border border-slate-200/60 hover:shadow-2xl hover:scale-105 hover:bg-white/90 transition-all duration-300 rounded-2xl'>
            <div className='flex gap-x-4 items-center mb-4'>
                <div className='p-3 rounded-xl bg-slate-100/70 border border-slate-200/60 group-hover:bg-slate-200/80 transition-colors'>
                    {Icon && <Icon className='text-2xl text-slate-700 group-hover:text-slate-900 transition-colors' />}
                </div>
                <div className='flex flex-col'>
                    <div className='text-sm font-medium text-slate-600 group-hover:text-slate-800 transition-colors'>LKR</div>
                    <div className='text-2xl font-bold text-slate-900 tracking-tight break-words leading-tight'>{amount.toLocaleString()}</div>
                </div>
            </div>
           <div className='flex flex-col text-sm mt-auto'>
                <div className='font-semibold text-slate-800 mb-1'>{topic}</div>
                {startDate && endDate && <div className='text-slate-600 text-xs'>{startDate} - {endDate}</div>}
            </div>
        </Card>
    )
}

export default AmountCard
'use client'
import { MonthlyPaymentRecord } from '@/hooks/use-monthly-payments'
import React, { useMemo, useState } from 'react'
import type { DateRange } from "react-day-picker"
import { DateRangePicker } from '../date-range-picker'
import DropdownComponent from '../drop-down-selector'
import { SwitchButton } from '../switch-button'
import TablePagination from '../table-pagination'
import { Button } from '../ui/button'
import { Card, CardHeader } from '../ui/card'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '../ui/table'
import { Download } from 'lucide-react'
import { exportToCSV, formatCurrency, formatDate, CSVColumn } from '@/utils/csv-export'

interface MonthlyPaymentTableProps {
  payments: MonthlyPaymentRecord[]
  filterData?: any
  filtersLoading?: boolean
}

const MonthlyPaymentTable: React.FC<MonthlyPaymentTableProps> = ({ payments, filterData, filtersLoading }) => {

    const [projectName, setProjectName] = useState('')
    const [lotNumber, setLotNumber] = useState('')
    const [customerName, setCustomerName] = useState('')
    const [paymentStatus, setPaymentStatus] = useState('')
    const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
    const [itemsPerPage, setItemsPerPage] = useState('10')
    const [currentPage, setCurrentPage] = useState(1)



    // Filtered payments
    const filteredPayments = useMemo(() => {
        return payments.filter(payment => {
            const matchesProject = !projectName || payment.projectName === projectName
            const matchesLot = !lotNumber || payment.Lots.includes(lotNumber)
            const matchesCustomer = !customerName || payment.customerName === customerName
            const matchesStatus = !paymentStatus || payment.status === paymentStatus
            
            // Date range filtering
            let matchesDateRange = true
            if (dateRange?.from || dateRange?.to) {
                const paymentDate = new Date(payment.date)
                if (dateRange.from && paymentDate < dateRange.from) matchesDateRange = false
                if (dateRange.to && paymentDate > dateRange.to) matchesDateRange = false
            }
            
            return matchesProject && matchesLot && matchesCustomer && matchesStatus && matchesDateRange
        })
    }, [payments, projectName, lotNumber, customerName, paymentStatus, dateRange])

    // Pagination logic
    const itemsPerPageNum = parseInt(itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPageNum
    const endIndex = startIndex + itemsPerPageNum
    const paginatedPayments = filteredPayments.slice(startIndex, endIndex)

    const clearFilters = () => {
        setProjectName('')
        setLotNumber('')
        setCustomerName('')
        setPaymentStatus('')
        setDateRange(undefined)
        setCurrentPage(1)
    }

    // CSV Export function
    const handleDownloadCSV = () => {
        // Define CSV columns
        const csvColumns: CSVColumn[] = [
            { key: 'agreementId', header: 'Agreement ID' },
            { key: 'projectName', header: 'Project Name' },
            { key: 'customerName', header: 'Customer Name' },
            { key: 'Lots', header: 'Lot No' },
            { key: 'paymentType', header: 'Payment Type' },
            { key: 'date', header: 'Date', formatter: formatDate },
            { key: 'amount', header: 'Amount', formatter: formatCurrency },
            { key: 'status', header: 'Status' }
        ]

        // Generate filename with current date and applied filters
        let filename = 'monthly-payments'
        if (dateRange?.from || dateRange?.to) {
            const fromStr = dateRange?.from ? dateRange.from.toISOString().split('T')[0] : 'start'
            const toStr = dateRange?.to ? dateRange.to.toISOString().split('T')[0] : 'end'
            filename += `_${fromStr}_to_${toStr}`
        }
        if (projectName) {
            filename += `_${projectName.replace(/[^a-zA-Z0-9]/g, '_')}`
        }
        filename += `_${new Date().toISOString().split('T')[0]}.csv`

        // Export to CSV
        exportToCSV(filteredPayments, csvColumns, filename)
    }
    return (
        <div>

            <Card>
                <CardHeader className='flex justify-between items-center p-4 flex-row'>
                    <div> Monthly Payment Table </div>
                </CardHeader>

                {/* Filter Section */}
                <div className='px-4 pb-4 '>
                    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-4'>
                        <DropdownComponent
                            label='Project Name'
                            options={filterData.projects.map((project: any) => ({
                                value: project,
                                label: project
                            }))}
                            selectedOption={projectName}
                            onSelect={(value) => {
                                setProjectName(value)
                                setCurrentPage(1)
                            }}
                            placeholder='Select Project Name'
                        />

                        <DropdownComponent
                            label='Lot Number'
                            options={filterData.lots.map((lot: any) => ({
                                value: lot,
                                label: lot
                            }))}
                            selectedOption={lotNumber}
                            onSelect={(value) => {
                                setLotNumber(value)
                                setCurrentPage(1)
                            }}
                            placeholder='Select Lot Number'
                        />

                        <DropdownComponent
                            label='Customer Name'
                            options={filterData.customers.map((customer: any) => ({
                                value: customer,
                                label: customer
                            }))}
                            selectedOption={customerName}
                            onSelect={(value) => {
                                setCustomerName(value)
                                setCurrentPage(1)
                            }}
                            placeholder='Select Customer Name'
                        />

                        <DropdownComponent
                            label='Payment Status'
                            options={[
                                { value: 'Paid', label: 'Paid' },
                                { value: 'Pending', label: 'Pending' }
                            ]}
                            selectedOption={paymentStatus}
                            onSelect={(value) => {
                                setPaymentStatus(value)
                                setCurrentPage(1)
                            }}
                            placeholder='Select Payment Status'
                        />

                        <DateRangePicker
                            selectedDate={dateRange}
                            onDateChange={(range) => {
                                setDateRange(range)
                                setCurrentPage(1)
                            }}
                            placeholder="Select payment date range"
                            label="Payment Period"
                        />

                        <div className='flex items-end justify-between col-span-2'>
                            <div>
                                <Button variant="outline" onClick={clearFilters}>Clear</Button>
                            </div>

                            <div>
                                <Button 
                                    onClick={handleDownloadCSV}
                                    disabled={filteredPayments.length === 0}
                                    className="flex items-center gap-2"
                                >
                                    <Download className="h-4 w-4" />
                                    Download CSV
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="w-full px-4">
                    <div className="h-[43vh] overflow-auto scrollbar-hide">
                        <Table className="table-fixed min-w-[1500px] border-0">
                            <TableHeader className="sticky top-0 bg-background z-10 border-0">
                                <TableRow>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Agreement ID</TableHead>
                                    <TableHead className="bg-background" style={{ width: '250px' }}>Project Name</TableHead>
                                    <TableHead className="bg-background" style={{ width: '300px' }}>Customer Name</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Lot No</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Payment Type</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Date</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Amount</TableHead>
                                    <TableHead className="bg-background text-right" style={{ width: '150px' }}>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPayments.length === 0 ? (
                                    <TableRow>
                                        <TableHead colSpan={8} className="text-center py-8 font-normal">
                                            No payment records found
                                        </TableHead>
                                    </TableRow>
                                ) : paginatedPayments.map((payment, index) => (
                                    <TableRow key={payment.agreementId + index} className="hover:bg-muted/50 border-0">
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{payment.agreementId}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '250px' }}>{payment.projectName}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '300px' }}>{payment.customerName}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{payment.Lots}</TableHead>
                                        <TableHead className="font-normal" style={{ width: '200px' }}>{payment.paymentType}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>
                                            {new Date(payment.date).toLocaleDateString()}
                                        </TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>
                                            LKR {payment.amount.toLocaleString()}
                                        </TableHead>
                                        <TableHead className={`font-normal text-right ${payment.status === 'Paid' ? 'text-green-600' : 'text-orange-600'}`} style={{ width: '150px' }}>
                                            {payment.status}
                                        </TableHead>
                                    </TableRow>
                                ))}
                            </TableBody>

                        </Table>
                    </div>
                </div>

                <TablePagination
                    itemsPerPage={itemsPerPage}
                    setItemsPerPage={(value) => {
                        setItemsPerPage(value)
                        setCurrentPage(1)
                    }}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    startingItem={startIndex + 1}
                    endingItem={Math.min(endIndex, filteredPayments.length)}
                    totalItems={filteredPayments.length}
                />





            </Card>


        </div>
    )
}

export default MonthlyPaymentTable
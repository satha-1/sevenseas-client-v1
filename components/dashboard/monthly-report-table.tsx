'use client'
import React, { useState } from 'react'
import DropdownComponent from '../drop-down-selector'
import { Button } from '../ui/button'
import { Card, CardHeader } from '../ui/card'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '../ui/table'
import { Download } from 'lucide-react'

import { DatePicker } from '../date-picker'

import { MonthlyFilterData, MonthlyReportRecord } from '@/hooks/use-monthly-report'
import TablePagination from '../table-pagination'
import { exportToCSV, formatCurrency, formatDate, CSVColumn } from '@/utils/csv-export'

interface MonthlyReportTableProps {
  records: MonthlyReportRecord[]
  filterData: MonthlyFilterData
  filtersLoading: boolean
}

const MonthlyReportTable: React.FC<MonthlyReportTableProps> = ({ records, filterData, filtersLoading }) => {

    const [projectName, setProjectName] = useState('')
    const [lotNumber, setLotNumber] = useState('')
    const [customerName, setCustomerName] = useState('')

    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
    const [itemsPerPage, setItemsPerPage] = useState('10')
    const [currentPage, setCurrentPage] = useState(1)

    // Filter records based on selected filters
    const filteredRecords = records.filter(record => {
        const projectMatch = !projectName || record.projectName === projectName
        const lotMatch = !lotNumber || record.lots.includes(lotNumber)
        const customerMatch = !customerName || record.customerName === customerName
        const dateMatch = !selectedDate || new Date(record.purchaseDate).toDateString() === selectedDate.toDateString()
        
        return projectMatch && lotMatch && customerMatch && dateMatch
    })

    // Pagination logic
    const itemsPerPageNum = parseInt(itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPageNum
    const endIndex = startIndex + itemsPerPageNum
    const paginatedRecords = filteredRecords.slice(startIndex, endIndex)

    // Clear all filters
    const clearFilters = () => {
        setProjectName('')
        setLotNumber('')
        setCustomerName('')
        setSelectedDate(undefined)
        setCurrentPage(1)
    }

    // CSV Export function
    const handleDownloadCSV = () => {
        // Define CSV columns
        const csvColumns: CSVColumn[] = [
            { key: 'agreementId', header: 'Agreement ID' },
            { key: 'purchaseDate', header: 'Purchase Date', formatter: formatDate },
            { key: 'customerName', header: 'Customer Name' },
            { key: 'nic', header: 'NIC' },
            { key: 'lots', header: 'Lot No' },
            { key: 'numberOfPerchases', header: 'Perch', formatter: (value) => value.toFixed(2) },
            { key: 'pricePerPerch', header: 'Price Per Perch', formatter: formatCurrency },
            { key: 'pendingAmmount', header: 'Balance', formatter: formatCurrency },
            { key: 'totalPayment', header: 'Total Land Value', formatter: formatCurrency },
            { key: 'numberOfBlocks', header: 'No of Blocks' },
            { key: 'receivedAmmount', header: 'Received', formatter: formatCurrency }
        ]

        // Add calculated fields to filtered records
        const dataWithCalculatedFields = filteredRecords.map((record) => ({
            ...record,
            numberOfBlocks: record.lots.split(',').length
        }))

        // Generate filename with current date and applied filters
        let filename = 'monthly-report'
        if (selectedDate) {
            filename += `_${selectedDate.toISOString().split('T')[0]}`
        }
        if (projectName) {
            filename += `_${projectName.replace(/[^a-zA-Z0-9]/g, '_')}`
        }
        filename += `_${new Date().toISOString().split('T')[0]}.csv`

        // Export to CSV
        exportToCSV(dataWithCalculatedFields, csvColumns, filename)
    }
    return (
        <div>

            <Card>
                <CardHeader className='flex justify-between items-center p-4 flex-row'>
                    <div> Monthly Report Table - Agreements of this month </div>
                </CardHeader>

                {/* Filter Section */}
                <div className='px-4 pb-4 '>
                    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-4'>
                        <DropdownComponent
                            label='Project Name'
                            options={filterData.projects.map(project => ({
                                value: project,
                                label: project
                            }))}
                            selectedOption={projectName}
                            onSelect={(value) => {
                                setProjectName(value)
                                setCurrentPage(1)
                            }}
                            placeholder={filtersLoading ? 'Loading...' : 'Select Project Name'}
                        />

                        <DropdownComponent
                            label='Lot Number'
                            options={filterData.lots.map(lot => ({
                                value: lot,
                                label: lot
                            }))}
                            selectedOption={lotNumber}
                            onSelect={(value) => {
                                setLotNumber(value)
                                setCurrentPage(1)
                            }}
                            placeholder={filtersLoading ? 'Loading...' : 'Select Lot Number'}
                        />

                        <DropdownComponent
                            label='Customer Name'
                            options={filterData.customers.map(customer => ({
                                value: customer,
                                label: customer
                            }))}
                            selectedOption={customerName}
                            onSelect={(value) => {
                                setCustomerName(value)
                                setCurrentPage(1)
                            }}
                            placeholder={filtersLoading ? 'Loading...' : 'Select Customer Name'}
                        />



                        <DatePicker
                            selectedDate={selectedDate}
                            onDateChange={(date) => {
                                setSelectedDate(date)
                                setCurrentPage(1)
                            }}
                            placeholder="Select Purchase Date"
                            label="Purchase Date"
                        />

                        <div className='flex items-end justify-between'>

                            <div >
                               
                                <Button variant="outline" onClick={clearFilters}>Clear</Button>
                            </div>

                            <div>
                                <Button 
                                    onClick={handleDownloadCSV}
                                    disabled={filteredRecords.length === 0}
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
                        <Table className="table-fixed min-w-[1800px] border-0">
                            <TableHeader className="sticky top-0 bg-background z-10 border-0">
                                <TableRow>
                                    <TableHead className="bg-background" style={{ width: '250px' }}>Agreement ID</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Purchase Date</TableHead>
                                    <TableHead className="bg-background" style={{ width: '300px' }}>Customer Name</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>NIC</TableHead>
                                    <TableHead className="bg-background" style={{ width: '250px' }}>Lot No</TableHead>
                                    <TableHead className="bg-background" style={{ width: '150px' }}>Perch</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Price Per Perch</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Balance</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Total Land Value</TableHead>
                                    <TableHead className="bg-background" style={{ width: '100px' }}>No of Blocks</TableHead>
                                    <TableHead className="bg-background text-right" style={{ width: '200px' }}>Received</TableHead>

                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredRecords.length === 0 ? (
                                    <TableRow>
                                        <TableHead colSpan={11} className="text-center py-8 font-normal">
                                            {records.length === 0 ? 'No records found for this month' : 'No records match the selected filters'}
                                        </TableHead>
                                    </TableRow>
                                ) : paginatedRecords.map((row, index) => (
                                    <TableRow key={row.agreementId || index} className="hover:bg-muted/50 border-0">
                                        <TableHead className=" font-normal" style={{ width: '250px' }}>{row.agreementId}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>
                                            {new Date(row.purchaseDate).toLocaleDateString()}
                                        </TableHead>
                                        <TableHead className=" font-normal" style={{ width: '300px' }}>{row.customerName}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.nic}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '250px' }}>{row.lots}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '150px' }}>{row.numberOfPerchases.toFixed(2)}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>
                                            LKR {row.pricePerPerch.toLocaleString()}
                                        </TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>
                                            LKR  {row.pendingAmmount.toLocaleString()}
                                        </TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>
                                            LKR {row.totalPayment.toLocaleString()}
                                        </TableHead>
                                        <TableHead className=" font-normal" style={{ width: '100px' }}>
                                            {row.lots.split(',').length}
                                        </TableHead>
                                        <TableHead className=" font-normal text-right" style={{ width: '200px' }}>
                                            LKR {row.receivedAmmount.toLocaleString()} {/* Assuming total payment is received */}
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
                    endingItem={Math.min(endIndex, filteredRecords.length)}
                    totalItems={filteredRecords.length}
                />





            </Card>


        </div>
    )
}

export default MonthlyReportTable
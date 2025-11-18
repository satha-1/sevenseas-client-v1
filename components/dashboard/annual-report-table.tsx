'use client'
import { useState, useMemo } from 'react'
import DropdownComponent from '../drop-down-selector'
import { Button } from '../ui/button'
import { Card, CardHeader } from '../ui/card'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '../ui/table'
import TablePagination from '../table-pagination'
import { AnnualReportRecord, FilterData } from '@/hooks/use-annual-report'

interface AnnualReportTableProps {
    data: AnnualReportRecord[]
    filterData: FilterData
    isLoading: boolean
    error: any
    filtersLoading: boolean
}

const AnnualReportTable = ({ 
    data: annualReportData, 
    filterData, 
    isLoading, 
    error, 
    filtersLoading 
}: AnnualReportTableProps) => {

    
    const [projectName, setProjectName] = useState('')
    const [lotNumber, setLotNumber] = useState('')
    const [customerName, setCustomerName] = useState('')
    const [startYear, setStartYear] = useState('')
    const [endYear, setEndYear] = useState('')
    const [itemsPerPage, setItemsPerPage] = useState('10')
    const [currentPage, setCurrentPage] = useState(1)

    // Filter and paginate data
    const filteredData = useMemo(() => {
        return annualReportData.filter((record: any) => {
            // Exact match for project name
            const matchesProject = !projectName || record.projectName === projectName
            
            // Check if any of the lots in the record match the selected lot
            const matchesLot = !lotNumber || record.lots.split(", ").some((lot: string) => lot.trim() === lotNumber)
            
            // Exact match for customer name
            const matchesCustomer = !customerName || record.customerName === customerName
            
            // Year range filtering
            const matchesStartYear = !startYear || record.year >= parseInt(startYear)
            const matchesEndYear = !endYear || record.year <= parseInt(endYear)
            
            return matchesProject && matchesLot && matchesCustomer && matchesStartYear && matchesEndYear
        })
    }, [annualReportData, projectName, lotNumber, customerName, startYear, endYear])

    const itemsPerPageNum = parseInt(itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPageNum
    const endIndex = startIndex + itemsPerPageNum
    const paginatedData = filteredData.slice(startIndex, endIndex)

    const handleClearFilters = () => {
        setProjectName('')
        setLotNumber('')
        setCustomerName('')
        setStartYear('')
        setEndYear('')
        setCurrentPage(1)
    }

    // Generate year options from 2000 to 2050
    const yearOptions = useMemo(() => {
        const years = []
        for (let year = 2000; year <= 2050; year++) {
            years.push({ value: year.toString(), label: year.toString() })
        }
        return years
    }, [])

    // Convert filter data to dropdown options
    const projectOptions = useMemo(() => 
        filterData.sites.map((site: string) => ({ value: site, label: site })), 
        [filterData.sites]
    )

    const lotOptions = useMemo(() => 
        filterData.lots.map((lot: string) => ({ value: lot, label: lot })), 
        [filterData.lots]
    )

    const customerOptions = useMemo(() => 
        filterData.buyers.map((buyer: string) => ({ value: buyer, label: buyer })), 
        [filterData.buyers]
    )
    return (
        <div>

            <Card>
                <CardHeader className='flex  p-4 '>
                    <div> Annual Report Table - Income from agreements for each year </div>

                </CardHeader>

                {/* Filter Section */}
                <div className='px-4 pb-4 '>
                    {filtersLoading && (
                        <div className="text-sm text-gray-500 mb-2">Loading filters...</div>
                    )}
                    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-4'>
                        <DropdownComponent
                            label='Project Name'
                            options={projectOptions}
                            selectedOption={projectName}
                            onSelect={(value) => {
                                setProjectName(value)
                                setCurrentPage(1)
                            }}
                            placeholder='Select Project Name'
                        />

                        <DropdownComponent
                            label='Lot Number'
                            options={lotOptions}
                            selectedOption={lotNumber}
                            onSelect={(value) => {
                                setLotNumber(value)
                                setCurrentPage(1)
                            }}
                            placeholder='Select Lot Number'
                        />

                        <DropdownComponent
                            label='Customer Name'
                            options={customerOptions}
                            selectedOption={customerName}
                            onSelect={(value) => {
                                setCustomerName(value)
                                setCurrentPage(1)
                            }}
                            placeholder='Select Customer Name'
                        />

                        <DropdownComponent
                            label='Start Year'
                            options={yearOptions}
                            selectedOption={startYear}
                            onSelect={(value) => {
                                setStartYear(value)
                                setCurrentPage(1)
                            }}
                            placeholder='Select Start Year'
                        />

                        
                        <DropdownComponent
                            label='End Year'
                            options={yearOptions}
                            selectedOption={endYear}
                            onSelect={(value) => {
                                setEndYear(value)
                                setCurrentPage(1)
                            }}
                            placeholder='Select End Year'
                        />

                        <div className='flex items-end justify-between'>
                            <div className='flex gap-x-2'>
                                <Button variant="outline" onClick={handleClearFilters}>Clear All</Button>
                            </div>
                        </div>
                    </div>
                    
                    {/* Results Summary */}
                    <div className='px-4 mb-2'>
                        <div className='text-sm text-gray-600'>
                            Showing {filteredData.length} of {annualReportData.length} records
                            {(projectName || lotNumber || customerName || startYear || endYear) && (
                                <span className='ml-2 text-blue-600'>
                                    (Filtered)
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="w-full px-4">
                    <div className="h-[40vh] overflow-auto scrollbar-hide">
                        <Table className="table-fixed min-w-[2200px] border-0">
                            <TableHeader className="sticky top-0 bg-background z-10 border-0">
                                <TableRow>
                                    <TableHead className="bg-background" style={{ width: '150px' }}>#</TableHead>
                                    <TableHead className="bg-background" style={{ width: '250px' }}>Agreement ID</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Customer Name</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Project Name</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Lot No</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Year</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>January</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>February</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>March</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>April</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>May</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>June</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>July</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>August</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>September</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>October</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>November</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>December</TableHead>
                                    <TableHead className="bg-background text-right" style={{ width: '200px' }}>Total</TableHead>

                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <TableRow>
                                        <TableHead colSpan={19} className="text-center py-8">
                                            Loading...
                                        </TableHead>
                                    </TableRow>
                                ) : error ? (
                                    <TableRow>
                                        <TableHead colSpan={19} className="text-center py-8 text-red-500">
                                            Error loading data: {error.message}
                                        </TableHead>
                                    </TableRow>
                                ) : paginatedData.length === 0 ? (
                                    <TableRow>
                                        <TableHead colSpan={19} className="text-center py-8">
                                            No data found
                                        </TableHead>
                                    </TableRow>
                                ) : (
                                    paginatedData.map((row:any, index:any) => (
                                        <TableRow key={`${row.agreementId}-${row.year}-${index}`} className="hover:bg-muted/50 border-0">
                                            <TableHead className=" font-normal" style={{ width: '150px' }}>{startIndex + index + 1}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '250px' }}>{row.agreementId}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.customerName}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.projectName}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.lots}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.year}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.jannary.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.february.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.march.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.april.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.may.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.june.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.july.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.august.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.september.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.october.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.november.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal" style={{ width: '200px' }}>{row.december.toLocaleString()}</TableHead>
                                            <TableHead className=" font-normal text-right" style={{ width: '200px' }}>{row.total.toLocaleString()}</TableHead>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>

                        </Table>
                    </div>
                </div>

                          <TablePagination
                    itemsPerPage={itemsPerPage}
                    setItemsPerPage={(value) => {
                        setItemsPerPage(value)
                        setCurrentPage(1) // Reset to first page when changing items per page
                    }}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    startingItem={startIndex + 1}
                    endingItem={Math.min(endIndex, filteredData.length)}
                    totalItems={filteredData.length}
                />





            </Card>


        </div>
    )
}

export default AnnualReportTable
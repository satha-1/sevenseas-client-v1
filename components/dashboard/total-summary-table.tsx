'use client'
import { useState } from 'react'
import DropdownComponent from '../drop-down-selector'
import { Button } from '../ui/button'
import { Card, CardHeader } from '../ui/card'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '../ui/table'
// import { DateRangePicker } from '../date-range-picker'
import { FaCaretLeft, FaCaretRight } from "react-icons/fa6"
import { DatePicker } from '../date-picker'
import PaginantionDropdownComponent from '../pagination-dropdown-component'
import monthlyReportTableData from './monthly-report-tabel-data'
import { Agreement, fetchPaymentsByDate, PaymentsOfAgreementData } from '@/hooks/use-total-summary'

interface TotalSummaryTableProps {
  agreements: Agreement[]
}

const TotalSummaryTable: React.FC<TotalSummaryTableProps> = ({ agreements }) => {
  console.log(agreements, 'agreements');

    const [selectedAgreement, setSelectedAgreement] = useState('')
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
    const [itemsPerPage, setItemsPerPage] = useState('10')
    const [paymentData, setPaymentData] = useState<PaymentsOfAgreementData | null>(null)
    const [isLoadingPayments, setIsLoadingPayments] = useState(false)
    const [paymentError, setPaymentError] = useState<string | null>(null)

    // Fetch payments when agreement and date are selected
    const fetchPayments = async () => {
        if (!selectedAgreement || !selectedDate) {
            setPaymentError('Please select both agreement and date')
            return
        }

        setIsLoadingPayments(true)
        setPaymentError(null)

        try {
            const response = await fetchPaymentsByDate(selectedAgreement, selectedDate.toISOString())
            setPaymentData(response.data)
        } catch (error) {
            console.error('Error fetching payments:', error)
            setPaymentError('Failed to fetch payment data')
        } finally {
            setIsLoadingPayments(false)
        }
    }

    // Clear all filters
    const clearFilters = () => {
        setSelectedAgreement('')
        setSelectedDate(undefined)
        setPaymentData(null)
        setPaymentError(null)
    }

    return (
        <div>

            <Card>
                <CardHeader className='flex p-4 '>
                    <div> Land Agreement Amounts </div>
                   
                </CardHeader>

                {/* Filter Section */}
                <div className='px-4 pb-4 '>
                    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-4'>
                        <DropdownComponent
                            label='Select Agreement'
                            options={agreements.map(agreement => ({
                                value: agreement.value,
                                label: agreement.label
                            }))}
                            selectedOption={selectedAgreement}
                            onSelect={(value) => setSelectedAgreement(value)}
                            placeholder='Select Agreement'
                        />

                     

                       



                        <DatePicker
                            selectedDate={selectedDate}
                            onDateChange={setSelectedDate}
                            placeholder="Land Owner Agreement Date"
                            label="Land Owner Agreement Date"
                        />

                        <div className='flex items-end justify-between'>

                            <div className='flex gap-x-2'>
                                <Button 
                                    onClick={fetchPayments} 
                                    disabled={!selectedAgreement || !selectedDate || isLoadingPayments}
                                >
                                    {isLoadingPayments ? 'Loading...' : 'Apply'}
                                </Button>
                                <Button variant="outline" onClick={clearFilters}>Clear</Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Agreement Info Section */}
                {paymentData && (
                    <div className="px-4 pb-4">
                        <div className="bg-blue-50 p-4 rounded-md border">
                            <h3 className="font-semibold text-lg mb-2">Agreement Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="font-medium">Customer:</span> {paymentData.agreementInfo.customerName}
                                </div>
                                <div>
                                    <span className="font-medium">Project:</span> {paymentData.agreementInfo.projectName}
                                </div>
                                <div>
                                    <span className="font-medium">Lots:</span> {paymentData.agreementInfo.lots}
                                </div>
                                <div>
                                    <span className="font-medium">Total Unpaid:</span> LKR {paymentData.summary.totalUnpaidAmount.toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Table Section */}
                <div className="w-full px-4">
                    <div className=" overflow-auto scrollbar-hide">
                        <Table className="table-fixed  border-0">
                            <TableHeader className="sticky top-0 bg-background z-10 border-0">
                                <TableRow>
                                    <TableHead className="bg-background" style={{ width: '350px' }}></TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Description</TableHead>
                                    <TableHead className="bg-background" style={{ width: '300px' }}>Date</TableHead>
                                    <TableHead className="bg-background " style={{ width: '200px' }}>Amount</TableHead>
                                   

                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paymentError && (
                                    <TableRow>
                                        <TableHead colSpan={4} className="text-center py-8 font-normal text-red-500">
                                            {paymentError}
                                        </TableHead>
                                    </TableRow>
                                )}
                                
                                {!paymentData && !paymentError && !isLoadingPayments && (
                                    <TableRow>
                                        <TableHead colSpan={4} className="text-center py-8 font-normal">
                                            Please select an agreement and date to view payment details
                                        </TableHead>
                                    </TableRow>
                                )}

                                {isLoadingPayments && (
                                    <TableRow>
                                        <TableHead colSpan={4} className="text-center py-8 font-normal">
                                            Loading payment data...
                                        </TableHead>
                                    </TableRow>
                                )}

                                {paymentData && (
                                    <>
                                        <TableRow className="hover:bg-muted/50 border-0">
                                            <TableHead className="font-normal" style={{ width: '350px' }}>
                                                To Receive Before ({new Date(paymentData.filterDate).toLocaleDateString()})
                                            </TableHead>
                                            <TableHead className="font-normal" style={{ width: '200px' }}>
                                                {paymentData.toReceiveBefore.count} payments
                                            </TableHead>
                                            <TableHead className="font-normal" style={{ width: '300px' }}>
                                                {paymentData.filterDate ? new Date(paymentData.filterDate).toLocaleDateString() : '-'}
                                            </TableHead>
                                            <TableHead className="font-normal" style={{ width: '200px' }}>
                                                LKR {paymentData.toReceiveBefore.totalAmount.toLocaleString()}
                                            </TableHead>
                                        </TableRow>
                                        
                                        <TableRow className="hover:bg-muted/50 border-0">
                                            <TableHead className="font-normal" style={{ width: '350px' }}>
                                                To Receive After ({new Date(paymentData.filterDate).toLocaleDateString()})
                                            </TableHead>
                                            <TableHead className="font-normal" style={{ width: '200px' }}>
                                                {paymentData.toReceiveAfter.count} payments
                                            </TableHead>
                                            <TableHead className="font-normal" style={{ width: '300px' }}>
                                                {paymentData.filterDate ? new Date(paymentData.filterDate).toLocaleDateString() : '-'}
                                            </TableHead>
                                            <TableHead className="font-normal" style={{ width: '200px' }}>
                                                LKR {paymentData.toReceiveAfter.totalAmount.toLocaleString()}
                                            </TableHead>
                                        </TableRow>
                                    </>
                                )}
                            </TableBody>

                        </Table>
                    </div>
                </div>

               





            </Card>


        </div>
    )
}

export default TotalSummaryTable
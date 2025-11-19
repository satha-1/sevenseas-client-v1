"use client"

import { AgreementFormEdit } from '@/components/agreement-form-edit'
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { agreement_api } from "@/lib/swr-config"
import type { DiscountRequest, DiscountRequestsResponse } from "@/types/DiscountRequest"
import type { Lot } from "@/types/Lot"
import { CheckCircle, FileText, Loader2, XCircle, Search, Plus } from "lucide-react"
import { useEffect, useState, useMemo } from 'react'
import { toast } from "react-hot-toast"
import Link from "next/link"
import { MobileNav } from "@/components/mobile-nav"
import { UserNav } from "@/components/user-nav"
import { RoleGuard } from "@/components/role-guard"

export default function DiscountRequestsPage() {
    const [discountRequests, setDiscountRequests] = useState<DiscountRequest[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedRequest, setSelectedRequest] = useState<DiscountRequest | null>(null)
    const [showAgreementForm, setShowAgreementForm] = useState(false)
    const [showRejectDialog, setShowRejectDialog] = useState(false)
    const [maxDiscount, setMaxDiscount] = useState('')
    const [rejectReason, setRejectReason] = useState('')
    const [updating, setUpdating] = useState<string | null>(null)
    const [selectedAgreement, setSelectedAgreement] = useState<any | null>(null)
    const [selectedAgreementLoading, setSelectedAgreementLoading] = useState(false)
    const [activeTab, setActiveTab] = useState('pending')
    const [currentPage, setCurrentPage] = useState(1)
    const [searchQuery, setSearchQuery] = useState('')
    const itemsPerPage = 5

    const [loadingLots, setLoadingLots] = useState(false)

    // Filtered requests based on search query
    const filteredRequests = useMemo(() => {
        if (!searchQuery.trim()) {
            return discountRequests
        }

        const query = searchQuery.toLowerCase()
        return discountRequests.filter(request => {
            const buyerName = request.buyerId?.fullName?.toLowerCase() || ''
            const buyerEmail = request.buyerId?.email?.toLowerCase() || ''
            const buyerNic = request.buyerId?.mobile?.toLowerCase() || '' // Using mobile as identifier since NIC might not be available
            const siteName = request.siteId?.name?.toLowerCase() || ''
            const requestId = request._id.toLowerCase()

            return buyerName.includes(query) ||
                   buyerEmail.includes(query) ||
                   buyerNic.includes(query) ||
                   siteName.includes(query) ||
                   requestId.includes(query)
        })
    }, [discountRequests, searchQuery])

    useEffect(() => {
        fetchDiscountRequests()
    }, [])

    const fetchDiscountRequests = async () => {
        try {
            const response = await agreement_api.get('/discount-requests')
            const data: DiscountRequestsResponse = response.data
            console.log(data);
            
            if (data.success) {
                setDiscountRequests(data.data)
            }
        } catch (error) {
            console.error('Error fetching discount requests:', error)
            toast.error('Failed to fetch discount requests')
        } finally {
            setLoading(false)
        }
    }

    const handleApprove = async (requestId: string) => {
        setUpdating(requestId)
        try {
            const response = await agreement_api.put(`/discount-requests/${requestId}`, {
                status: 'Approved'
            })

            if (response.status === 200) {
                toast.success('Discount request approved successfully')
                fetchDiscountRequests()
            } else {
                toast.error('Failed to approve discount request')
            }
        } catch (error) {
            console.error('Error approving discount request:', error)
            toast.error('Failed to approve discount request')
        } finally {
            setUpdating(null)
        }
    }

    // Approve confirmation flow
    const [approvingRequest, setApprovingRequest] = useState<DiscountRequest | null>(null)
    const [showApproveConfirmDialog, setShowApproveConfirmDialog] = useState(false)
    const [approvingAgreement, setApprovingAgreement] = useState<any | null>(null)
    const [approvingAgreementLoading, setApprovingAgreementLoading] = useState(false)

    const confirmApprove = async () => {
        if (!approvingRequest) return
        const id = approvingRequest._id
        // call existing handler
        await handleApprove(id)
        setShowApproveConfirmDialog(false)
        setApprovingRequest(null)
    }

    const renderAgreementDetails = (agreement: any) => {
        if (!agreement) return <p className="text-sm text-muted-foreground">No agreement data available</p>

        const installments = agreement.installments || agreement.paymentPlan || agreement.installmentSchedule || agreement.installmentsDetails

        const formatMaybeDate = (d: any) => {
            try {
                if (!d) return ''
                const dt = new Date(d)
                if (isNaN(dt.getTime())) return ''
                return dt.toLocaleDateString()
            } catch (e) {
                return ''
            }
        }

        return (
            <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <div className="text-xs text-muted-foreground">Agreement ID</div>
                        <div className="font-medium truncate">{agreement._id || agreement.id || agreement.agreementNumber || 'N/A'}</div>
                    </div>
                    {agreement.totalAmount !== undefined && (
                        <div>
                            <div className="text-xs text-muted-foreground">Total Amount</div>
                            <div className="font-medium">Rs. {(agreement.totalAmount).toLocaleString()}</div>
                        </div>
                    )}
                    {agreement?.agreementId?.siteName && (
                        <div>
                            <div className="text-xs text-muted-foreground">Site</div>
                            <div className="font-medium">{agreement?.agreementId?.siteName}</div>
                        </div>
                    )}
                    {agreement.buyer && (
                        <div>
                            <div className="text-xs text-muted-foreground">Buyer</div>
                            <div className="font-medium">{agreement.buyer.fullName || agreement.buyerName || agreement.buyer?.fullName}</div>
                        </div>
                    )}
                </div>

                {installments && Array.isArray(installments) && (
                    <div>
                        <div className="text-xs text-muted-foreground mb-2">Payment Plan</div>

                        {/* Scrollable responsive grid: grows to more columns on larger screens and scrolls when tall */}
                        <div className="max-h-[40vh] sm:max-h-[50vh] lg:max-h-[60vh] overflow-y-auto pr-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                                {installments.map((it: any, idx: number) => (
                                    <div key={idx} className="p-3 bg-background/50 border border-gray-100 rounded flex flex-col min-h-[72px]">
                                        <div className="flex items-center justify-between flex-col text-left">
                                            <div className="text-sm font-medium break-words whitespace-normal">{it.name || `Installment ${idx + 1}`}</div>
                                            <div className="text-sm font-semibold">Rs. {(it.amount ?? it.dueAmount ?? it.value ?? 0).toLocaleString()}</div>
                                        </div>
                                        <div className="text-xs text-muted-foreground mt-1">
                                            {it.dueDate ? `Due: ${formatMaybeDate(it.dueDate)}` : (it.dueAt ? `Due: ${formatMaybeDate(it.dueAt)}` : '')}
                                        </div>
                                        {it.status && (
                                            <div className="text-xs mt-2">
                                                <span className="text-muted-foreground">Status: </span>
                                                <span className="font-medium">{it.status}</span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {!installments && (
                    <div className="text-sm text-muted-foreground">No payment plan details available</div>
                )}
            </div>
        )
    }

    // Helper to fetch full agreement when only an id or incomplete object is present
    const fetchAgreementIfNeeded = async (agreementRef: any) => {
        if (!agreementRef) return null

        // If we already have a full object with installments, return as-is
        const installments = agreementRef.installments || agreementRef.paymentPlan || agreementRef.installmentSchedule || agreementRef.installmentsDetails
        if (typeof agreementRef === 'object' && Array.isArray(installments) && installments.length > 0) {
            return agreementRef
        }

        // Determine id
        const id = typeof agreementRef === 'string' ? agreementRef : (agreementRef._id || agreementRef.id || agreementRef.agreementId)
        if (!id) return null

        try {
            const resp = await agreement_api.get(`/agreements/${id}`)
            if (resp?.data?.success) return resp.data.data
            return resp?.data || null
        } catch (e) {
            console.error('Failed to fetch agreement', e)
            toast.error('Failed to load agreement details')
            return null
        }
    }

    const handleReject = async () => {
        if (!selectedRequest) return

        setUpdating(selectedRequest._id)
        try {

            console.log(maxDiscount, "maxDiscount");
            
            const response = await agreement_api.put(`/discount-requests/${selectedRequest._id}`, {
                status: 'Rejected',
                maxDiscount: maxDiscount ? Number.parseFloat(maxDiscount) : 0,
                rejectReason: rejectReason
            })

            if (response.status === 200) {
                toast.success('Discount request rejected')
                setShowRejectDialog(false)
                setMaxDiscount('')
                setRejectReason('')
                setSelectedRequest(null)
                fetchDiscountRequests()
            } else {
                toast.error('Failed to reject discount request')
            }
        } catch (error) {
            console.error('Error rejecting discount request:', error)
            toast.error('Failed to reject discount request')
        } finally {
            setUpdating(null)
        }
    }



    // New: open agreement form after ensuring full agreement is loaded
    const openAgreementForm = async (request: DiscountRequest) => {
        setSelectedRequest(request)
        setSelectedAgreementLoading(true)
        const agr = await fetchAgreementIfNeeded((request as any).agreementId)
        setSelectedAgreement(agr)
        setSelectedAgreementLoading(false)
        setShowAgreementForm(true)
    }

    const getFilteredRequests = (status: string) => {
        return filteredRequests.filter(request => request.status.toLowerCase() === status.toLowerCase())
    }

    const getPaginatedRequests = (status: string) => {
        const filtered = getFilteredRequests(status)
        const startIndex = (currentPage - 1) * itemsPerPage
        const endIndex = startIndex + itemsPerPage
        return filtered.slice(startIndex, endIndex)
    }

    const getTotalPages = (status: string) => {
        const filtered = getFilteredRequests(status)
        return Math.ceil(filtered.length / itemsPerPage)
    }

    const handlePageChange = (page: number) => {
        setCurrentPage(page)
    }

    const handleTabChange = (tab: string) => {
        setActiveTab(tab)
        setCurrentPage(1) // Reset to first page when changing tabs
        setSearchQuery('') // Clear search when changing tabs
    }

    const shouldShowAgreementButton = (request: DiscountRequest) => {
        // Only show if agreementId exists and has a status of Waiting when paymentType is customPlan
        const agreement = (request as any).agreementId
        const agreementStatus = (agreement && typeof agreement === 'object') ? agreement.status : null

        if (request.status === 'Rejected' && request.paymentType === 'customPlan' && agreementStatus === 'Waiting') {
            return true
        }

        return false
    }



    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Approved':
                return <Badge className="bg-green-100 text-green-800">Approved</Badge>
            case 'Rejected':
                return <Badge className="bg-red-100 text-red-800">Rejected</Badge>
            default:
                return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
        }
    }

    const formatAgreementIdentifier = (agreement: any) => {
        if (!agreement) return 'N/A'
        if (typeof agreement === 'string') return agreement
        return agreement._id || agreement.id || agreement.agreementNumber || agreement.agreementId || 'N/A'
    }

    const DiscountRequestCard = ({ request }: { request: DiscountRequest }) => (
        <Card key={request._id} className="w-full">
            <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                    <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg leading-tight">
                            {(request.siteId?.name || (typeof request.siteId === 'string' ? request.siteId : 'Unknown Site'))} - Lot Agreement
                        </CardTitle>
                        <p className="text-sm text-gray-600 mt-1 break-words">
                            Buyer: {request.buyerId?.fullName || (request as any).buyerName || 'Unknown Buyer'} ({request.buyerId?.email || 'N/A'})
                        </p>
                        <p className="text-sm text-gray-600 mt-1 break-words">
                            Agreement: {formatAgreementIdentifier((request as any).agreementId)}
                        </p>
                        {/* Show 'Payment plan adjusted' and approved/total discount only for customPlan payment type when request is still Pending */}
                        {request.paymentType === 'customPlan' && request.status === 'Pending' && (
                            <div className="mt-2">
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-green-100 text-green-800">Payment plan adjusted</Badge>
                                </div>
                                <div className="text-sm text-gray-700 mt-1">
                                    Approved Extra Discount: Rs. {((request as any).agreementId?.extraDiscount ?? (request as any).agreementId?.approvedExtraDiscount ?? 0).toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-700 mt-1">
                                    Total Discount: Rs. {((request as any).agreementId?.totalBeforeDiscount  - (request as any).agreementId?.totalPayment).toLocaleString()}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="flex-shrink-0 sm:ml-4">
                        {getStatusBadge(request.status)}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                    <div className="space-y-1">
                        <Label className="text-sm font-medium text-gray-700">Requested Amount</Label>
                        <p className="text-lg font-semibold text-green-600">Rs. {request.ammount.toLocaleString()}</p>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-sm font-medium text-gray-700">Payment Type</Label>
                        <p className="capitalize text-gray-900 font-medium">{request.paymentType}</p>
                    </div>
                    <div className="space-y-1 sm:col-span-2 lg:col-span-1">
                        <Label className="text-sm font-medium text-gray-700">Created</Label>
                        <p className="text-sm text-gray-600">{new Date(request.createdAt).toLocaleDateString()}</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-100">
                    {request.status === 'Pending' && (
                        <>
                        <RoleGuard requiredPermission={[
                    { module: "main_navigation", submodule: "Discount Requests", action: "approve" }
                  ]}
                >
                        
                            <Button
                                onClick={async () => {
                                    setApprovingRequest(request)
                                    setShowApproveConfirmDialog(true)
                                    // fetch agreement details if needed
                                    setApprovingAgreementLoading(true)
                                    const agr = await fetchAgreementIfNeeded((request as any).agreementId)
                                    setApprovingAgreement(agr)
                                    setApprovingAgreementLoading(false)
                                }}
                                disabled={updating === request._id}
                                className="bg-green-600 hover:bg-green-700 flex-1 sm:flex-none"
                                size="sm"
                            >
                                {updating === request._id ? (
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                ) : (
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                )}
                                Approve
                            </Button>
                            </RoleGuard>

                            <RoleGuard requiredPermission={[
                    { module: "main_navigation", submodule: "Property Management", action: "approve" }
                  ]}
                >
                                    <Button
                                        variant="destructive"
                                        onClick={async () => {
                                            setSelectedRequest(request)
                                            setShowRejectDialog(true)
                                            setSelectedAgreementLoading(true)
                                            const agr = await fetchAgreementIfNeeded((request as any).agreementId)
                                            setSelectedAgreement(agr)
                                            setSelectedAgreementLoading(false)
                                        }}
                                        className="flex-1 sm:flex-none"
                                        size="sm"
                                    >
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Reject
                                    </Button>
                                </RoleGuard>
                        </>
                    )}
<RoleGuard requiredPermission={[
                    { module: "main_navigation", submodule: "Discount Requests", action: "view" }
                  ]}
                >
                    {shouldShowAgreementButton(request) && (
                        <Button
                            variant="outline"
                            onClick={() => openAgreementForm(request)}
                            className="flex-1 sm:flex-none"
                            size="sm"
                        >
                            <FileText className="h-4 w-4 mr-2" />
                            {request.status === 'Rejected' ? 'Adjust Payment Plan' : 'View Agreement'}
                        </Button>
                    )}
                    </RoleGuard>
                </div>
            </CardContent>
        </Card>
    )

    const PaginationControls = ({ status }: { status: string }) => {
        const totalPages = getTotalPages(status)
        const totalItems = getFilteredRequests(status).length

        if (totalPages <= 1) return null

        return (
            <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mt-6 pt-6 border-t">
                <div className="text-sm text-gray-600 text-center sm:text-left">
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} requests
                </div>
                <div className="flex items-center justify-center sm:justify-end gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="px-3"
                    >
                        Previous
                    </Button>

                    {/* Page numbers - responsive */}
                    <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                            .filter(page => {
                                // On mobile, show fewer pages
                                const isMobile = typeof window !== 'undefined' && window.innerWidth < 640
                                if (isMobile) {
                                    return page === 1 ||
                                           page === totalPages ||
                                           (page >= currentPage - 1 && page <= currentPage + 1)
                                }
                                // Show first page, last page, current page, and pages around current
                                return page === 1 ||
                                       page === totalPages ||
                                       (page >= currentPage - 1 && page <= currentPage + 1)
                            })
                            .map((page, index, array) => (
                                <div key={page} className="flex items-center">
                                    {index > 0 && array[index - 1] !== page - 1 && (
                                        <span className="px-2 text-gray-400 text-sm">...</span>
                                    )}
                                    <Button
                                        variant={currentPage === page ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => handlePageChange(page)}
                                        className="min-w-[40px] h-9"
                                    >
                                        {page}
                                    </Button>
                                </div>
                            ))}
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="px-3"
                    >
                        Next
                    </Button>
                </div>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    return (
        <div className="flex h-screen overflow-hidden">
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Header */}
                <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
                    <div className="flex h-16 items-center justify-between px-4 md:px-6">
                        <div className="flex items-center gap-2 md:gap-4">
                            <div className="flex items-center">
                                <MobileNav />
                            </div>
                        </div>
                        <div className="flex items-center gap-2 md:gap-4">
                            <div className="relative w-full max-w-[180px] md:max-w-[240px]">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search requests..."
                                    className="w-full pl-8"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <UserNav />
                        </div>
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto">
                    <div className="container py-6 md:py-8">
                        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Discount Requests</h2>
                                <p className="text-muted-foreground">Manage discount requests for agreements</p>
                            </div>
                        </div>

                        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="pending">
                        Pending ({getFilteredRequests('pending').length})
                    </TabsTrigger>
                    <TabsTrigger value="approved">
                        Approved ({getFilteredRequests('approved').length})
                    </TabsTrigger>
                    <TabsTrigger value="rejected">
                        Rejected ({getFilteredRequests('rejected').length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="mt-6">
                    <div className="grid gap-4 sm:gap-6">
                        {getPaginatedRequests('pending').map((request) => (
                            <DiscountRequestCard key={request._id} request={request} />
                        ))}
                    </div>
                    {getFilteredRequests('pending').length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No pending discount requests</p>
                        </div>
                    )}
                    {getFilteredRequests('pending').length > 0 && (
                        <PaginationControls status="pending" />
                    )}
                </TabsContent>

                <TabsContent value="approved" className="mt-6">
                    <div className="grid gap-4 sm:gap-6">
                        {getPaginatedRequests('approved').map((request) => (
                            <DiscountRequestCard key={request._id} request={request} />
                        ))}
                    </div>
                    {getFilteredRequests('approved').length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No approved discount requests</p>
                        </div>
                    )}
                    {getFilteredRequests('approved').length > 0 && (
                        <PaginationControls status="approved" />
                    )}
                </TabsContent>

                <TabsContent value="rejected" className="mt-6">
                    <div className="grid gap-4 sm:gap-6">
                        {getPaginatedRequests('rejected').map((request) => (
                            <DiscountRequestCard key={request._id} request={request} />
                        ))}
                    </div>
                    {getFilteredRequests('rejected').length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No rejected discount requests</p>
                        </div>
                    )}
                    {getFilteredRequests('rejected').length > 0 && (
                        <PaginationControls status="rejected" />
                    )}
                </TabsContent>
            </Tabs>

            {/* Agreement Form Dialog */}
            <Dialog open={showAgreementForm} onOpenChange={setShowAgreementForm}>
                <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Update Agreement</DialogTitle>
                    </DialogHeader>
                    {selectedRequest && loadingLots && (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin mr-2" />
                            <span>Loading lot details...</span>
                        </div>
                    )}
                    <RoleGuard requiredPermission={[
                    { module: "main_navigation", submodule: "Discount Requests", action: "update" }
                  ]}
                >
                    {selectedRequest && !loadingLots && (
                        <AgreementFormEdit
                            onClose={async () => {
                                setShowAgreementForm(false)
                                // clear selection and refresh requests so button visibility/status updates
                                setSelectedRequest(null)
                                setSelectedAgreement(null)
                                await fetchDiscountRequests()
                            }}
                            agreement={selectedAgreement || (selectedRequest.agreementId as any)}
                            selectedUser
                        />
                    )}
                    </RoleGuard>
                </DialogContent>
            </Dialog>

            {/* Reject Discount Request Dialog */}
            <Dialog open={showRejectDialog} onOpenChange={(open) => {
                setShowRejectDialog(open)
                if (!open) {
                    setMaxDiscount('')
                    setRejectReason('')
                    setSelectedRequest(null)
                    setSelectedAgreement(null)
                    setSelectedAgreementLoading(false)
                }
            }}>
                <DialogContent className="mx-4 w-full max-w-full sm:max-w-3xl max-h-[60vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Reject Discount Request</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        {/* Show agreement/request details to reviewer before rejecting */}
                        {selectedRequest ? (
                            <div className="p-3 border rounded">
                                <div className="mb-2">
                                    <div className="text-xs text-muted-foreground">Request ID</div>
                                    <div className="font-medium">{selectedRequest._id}</div>
                                </div>
                                <div className="mb-2">
                                    <div className="text-xs text-muted-foreground">Requested Amount</div>
                                    <div className="font-medium">Rs. {selectedRequest.ammount.toLocaleString()}</div>
                                </div>
                                <div className="mb-2">
                                    <div className="text-xs text-muted-foreground">Agreement Details</div>
                                    <div className="mt-2">
                                        {selectedAgreementLoading ? (
                                            <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> <span className="text-sm text-muted-foreground">Loading agreement...</span></div>
                                        ) : (
                                            renderAgreementDetails(selectedAgreement || (selectedRequest as any).agreementId)
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : null}

                        <div>
                            <Label htmlFor="maxDiscount">Maximum Possible Discount (Optional)</Label>
                            <Input
                                id="maxDiscount"
                                type="number"
                                placeholder="Enter maximum discount amount"
                                value={maxDiscount}
                                onChange={(e) => setMaxDiscount(e.target.value)}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="rejectReason">Reason for Rejection</Label>
                            <Textarea
                                id="rejectReason"
                                placeholder="Enter reason for rejection"
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                className="mt-1"
                            />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2 sm:justify-end pt-2">
                            <Button
                                variant="outline"
                                onClick={() => setShowRejectDialog(false)}
                                className="sm:flex-none"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleReject}
                                disabled={updating === selectedRequest?._id}
                                variant="destructive"
                                className="sm:flex-none"
                            >
                                {updating === selectedRequest?._id ? (
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                ) : null}
                                Reject Request
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Approve Confirmation Dialog */}
            <Dialog open={showApproveConfirmDialog} onOpenChange={(open) => {
                setShowApproveConfirmDialog(open)
                if (!open) {
                    setApprovingRequest(null)
                    setApprovingAgreement(null)
                    setApprovingAgreementLoading(false)
                }
            }}>
                <DialogContent className="mx-4 w-full max-w-full sm:max-w-4xl max-h-[70vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Confirm Approve Discount Request</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">You're about to approve this discount request. Please review the agreement details and payment plan below before confirming.</p>

                        {approvingRequest ? (
                            <div className="p-4 border rounded">
                                <div className="mb-2">
                                    <div className="text-xs text-muted-foreground">Request ID</div>
                                    <div className="font-medium">{approvingRequest._id}</div>
                                </div>

                                <div className="mb-2">
                                    <div className="text-xs text-muted-foreground">Requested Amount</div>
                                    <div className="font-medium">Rs. {approvingRequest.ammount.toLocaleString()}</div>
                                </div>

                                <div className="mb-2">
                                    <div className="text-xs text-muted-foreground">Agreement Details</div>
                                    <div className="mt-2">
                                        {approvingAgreementLoading ? (
                                            <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> <span className="text-sm text-muted-foreground">Loading agreement...</span></div>
                                        ) : (
                                            renderAgreementDetails(approvingAgreement || (approvingRequest as any).agreementId)
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-sm text-muted-foreground">No request selected</div>
                        )}
                    </div>

                    <div className="mt-4 flex justify-end gap-2">
                        <Button variant="outline" onClick={() => { setShowApproveConfirmDialog(false); setApprovingRequest(null) }}>Cancel</Button>
                        <Button onClick={confirmApprove} disabled={!approvingRequest || updating === approvingRequest?._id} className="bg-green-600 hover:bg-green-700">
                            {updating === approvingRequest?._id ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                                <CheckCircle className="h-4 w-4 mr-2" />
                            )}
                            Confirm Approve
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
                    </div>
                </main>
            </div>
        </div>
    )
}
"use client"

import { CommissionRequestCard } from '@/components/commission-request-card'
import { approvedCommissionRequests, firstApprovedCommissionRequests } from '@/components/commission-request-data'
import React, { useState } from 'react'
import { CommissionRequest } from '@/types/CommissionRequest'

const page = () => {
  // State to manage the commission requests in different sections
  const [pendingRequests, setPendingRequests] = useState<CommissionRequest[]>(firstApprovedCommissionRequests)
  const [fullyApprovedRequests, setFullyApprovedRequests] = useState<CommissionRequest[]>(approvedCommissionRequests)

  // Function to handle moving a request from pending to fully approved
  const handleConfirmApproval = (id: string) => {
    // Find the request in pending list
    const requestToMove = pendingRequests.find(req => req._id === id)
    if (requestToMove) {
      // Update the request status to approved
      const updatedRequest = {
        ...requestToMove,
        status: "approved" as const,
        isApproved: true,
        message: "Commission request has been confirmed and fully approved.",
        updatedAt: new Date().toISOString()
      }
      
      // Remove from pending and add to approved
      setPendingRequests(prev => prev.filter(req => req._id !== id))
      setFullyApprovedRequests(prev => [...prev, updatedRequest])
      
      console.log('Confirmed approval for commission request:', id)
    }
  }

  // Dummy functions for onApprove and onReject
  const handleApprove = (id: string) => {
    console.log('Approve commission request:', id)
  }

  const handleReject = (id: string, message: string) => {
    console.log('Reject commission request:', id, message)
  }

  return (
    <div className="container mx-auto p-6">
      {/* Commission Requests After First Approval Section */}
      <div className="mb-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Commission Requests After First Approval</h1>
          <p className="text-muted-foreground">
            These requests have received initial approval and are awaiting final confirmation.
          </p>
        </div>
        {pendingRequests.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
            {pendingRequests.map((request) => (
              <CommissionRequestCard
                key={request._id}
                request={request}
                onApprove={handleApprove}
                onReject={handleReject}
                onConfirmApproval={handleConfirmApproval}
                isUpdating={false}
                isCompact={true}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p>No commission requests pending final approval.</p>
          </div>
        )}
      </div>

      {/* Fully Approved Commission Requests Section */}
      <div className="mb-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Approved Commission Requests</h1>
          <p className="text-muted-foreground">
            These requests have been fully approved and confirmed.
          </p>
        </div>
        
        {fullyApprovedRequests.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
            {fullyApprovedRequests.map((request) => (
              <CommissionRequestCard
                key={request._id}
                request={request}
                onApprove={handleApprove}
                onReject={handleReject}
                isUpdating={false}
                isCompact={true}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p>No fully approved commission requests yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default page
"use client"

import React from 'react'
import { MobileNav } from '@/components/mobile-nav'
import { UserNav } from '@/components/user-nav'
import { useAgreements } from '@/contexts/agreement-context'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsContent, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { format } from 'date-fns'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { Download } from 'lucide-react'
import { handleDownloadQuotation } from './handleDownload'

const QuotationPage = () => {
  const { agreements, isLoading } = useAgreements()

  // Filter agreements by stage 'waiting' or 'pending' OR status 'Pending' as fallback
  const waiting = (agreements || []).filter(a => {
    const stage = (a as any).stage?.toString()?.toLowerCase()
    const status = a.status?.toString()?.toLowerCase()
    return stage === 'waiting' || status === 'waiting'
  })

  const pending = (agreements || []).filter(a => {
    const stage = (a as any).stage?.toString()?.toLowerCase()
    const status = a.status?.toString()?.toLowerCase()
    return stage === 'pending' || status === 'pending'
  })

  const [openAgreement, setOpenAgreement] = useState<any | null>(null)
  const router = useRouter()

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2 md:gap-4">
            <div className="flex items-center">
              <MobileNav />
            </div>
            <h1 className="text-lg font-semibold ml-2">Quotations</h1>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <UserNav />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <h2 className="text-2xl font-bold mb-4">Waiting / Pending Quotations</h2>

          {isLoading ? (
            <p>Loading...</p>
          ) : (
            <Tabs defaultValue="waiting">
              <TabsList className="mb-4">
                <TabsTrigger value="waiting">Waiting ({waiting.length})</TabsTrigger>
                <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="waiting">
                {waiting.length === 0 ? (
                  <p className="text-muted-foreground">No waiting quotations.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {waiting.map((a) => (
                      <Card key={a.id} className="border">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm">{a.buyerId?.fullName || 'Unknown'}</CardTitle>
                            <Badge>{(a as any).stage || a.status}</Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">Quotation: {a.id}</p>
                          <p className="text-sm">Site: {typeof a.siteId === 'string' ? a.siteId : a.siteId?.name || 'N/A'}</p>
                          <p className="text-sm font-medium">LKR {a.totalPayment?.toLocaleString?.() || '0'}</p>
                          <div className="mt-3">
                              <div className="flex items-center gap-2">
                                <Button size="sm" onClick={() => setOpenAgreement(a)}>View Details</Button>
                                <Button size="sm" variant="outline" onClick={() => handleDownloadQuotation(a)}>
                                  Download Quotation
                                </Button>
                              </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="pending">
                {pending.length === 0 ? (
                  <p className="text-muted-foreground">No pending quotations.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {pending.map((a) => (
                      <Card key={a.id} className="border">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm">{a.buyerId?.fullName || 'Unknown'}</CardTitle>
                            <Badge>{(a as any).stage || a.status}</Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">Quotation: {a.id}</p>
                          <p className="text-sm">Site: {typeof a.siteId === 'string' ? a.siteId : a.siteId?.name || 'N/A'}</p>
                          <p className="text-sm font-medium">LKR {a.totalPayment?.toLocaleString?.() || '0'}</p>
                          <div className="mt-3">
                            <div className="flex items-center gap-2">
                              <Button size="sm" onClick={() => setOpenAgreement(a)}>View Details</Button>
                              <Button size="sm" variant="outline" onClick={() => handleDownloadQuotation(a)}>
                                Download Quotation
                              </Button>
                            </div>
                            <div className="mt-2">
                              <Button size="sm" variant="secondary" className="w-full md:w-auto" onClick={() => router.push(`/payments?quotationId=${a.id}`)}>
                                Proceed to Payment
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}

          {/* Details Dialog */}
          <Dialog open={!!openAgreement} onOpenChange={(val) => { if (!val) setOpenAgreement(null) }}>
              <DialogContent>
              <DialogHeader>
                <DialogTitle>Quotation Details</DialogTitle>
                <DialogDescription>
                  {openAgreement ? `Quotation ${openAgreement.id}` : ''}
                </DialogDescription>
              </DialogHeader>

              {openAgreement && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium">Buyer</h4>
                    <p>{openAgreement.buyerId?.fullName || 'Unknown'}</p>
                    <p className="text-xs text-muted-foreground">{openAgreement.buyerId?.email}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium">Site</h4>
                    <p>{typeof openAgreement.siteId === 'string' ? openAgreement.siteId : openAgreement.siteId?.name}</p>
                    <p className="text-xs text-muted-foreground">{openAgreement.siteId?.address}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium">Payment</h4>
                    <p>Total: LKR {openAgreement.totalPayment?.toLocaleString?.() || '0'}</p>
                    <p>Down Payment: LKR {openAgreement.downPayment?.toLocaleString?.() || '0'}</p>
                    <p>Created: {openAgreement.createdAt ? format(new Date(openAgreement.createdAt), 'PPP') : 'N/A'}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium">Installments</h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {openAgreement.installments?.map((inst: any, idx: number) => (
                        <div key={idx} className={`p-2 rounded border ${inst.paid ? 'bg-green-50 border-green-100' : 'bg-yellow-50 border-yellow-100'}`}>
                          <div className="text-sm font-medium">{inst.type || 'Payment'}</div>
                          <div className="text-xs text-muted-foreground">{inst.date ? format(new Date(inst.date), 'PPP') : 'N/A'}</div>
                          <div className="text-sm">LKR {inst.amount?.toLocaleString?.() || '0'}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <DialogFooter>
                <div className="flex flex-col w-full">
                  <div className="flex gap-2">
                    <Button onClick={() => setOpenAgreement(null)}>Close</Button>
                    <Button variant="outline" onClick={() => openAgreement && handleDownloadQuotation(openAgreement)}>
                      <Download className="mr-2 h-4 w-4" />
                      Download Quotation
                    </Button>
                  </div>
                  {openAgreement && (((openAgreement as any).stage?.toString?.().toLowerCase?.() === 'pending') || (openAgreement.status?.toString?.().toLowerCase?.() === 'pending')) && (
                    <div className="mt-2">
                      <Button variant="secondary" className="w-full md:w-auto" onClick={() => router.push(`/payments?quotationId=${openAgreement.id}`)}>
                        Proceed to Payment
                      </Button>
                    </div>
                  )}
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </div>
  )
}

export default QuotationPage
"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import LotsBarChart from "@/components/lots-bar-chart";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 0,
  }).format(price);
}

export default function LotsSection({ lots }: { lots: any[] }) {
  const [page, setPage] = useState(1);
  const rowsPerPage = 13;

  const startIndex = (page - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const paginatedLots = lots?.slice(startIndex, endIndex) || [];
  const totalPages = Math.ceil((lots?.length || 0) / rowsPerPage);

  const chartData = [
    { name: "Available", value: lots?.filter((l) => l.status === "Available").length || 0 },
    { name: "Reserved", value: lots?.filter((l) => l.status === "Reserved").length || 0 },
    { name: "Sold", value: lots?.filter((l) => l.status === "Sold").length || 0 },
  ];

  return (
    <div className="overflow-x-auto px-5 pb-5">
      <div className="grid grid-cols-2 gap-8">
        <div className="overflow-x-auto">
          <Table className="w-full border rounded-xl shadow-sm">
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-semibold text-left">Lot Number</TableHead>
                <TableHead className="font-semibold text-right">Size (perch)</TableHead>
                <TableHead className="font-semibold text-right">Price per perch</TableHead>
                <TableHead className="font-semibold text-right">Status</TableHead>
                <TableHead className="font-semibold text-right">Total lot price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!lots || lots.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-gray-500"
                  >
                    No lots found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedLots.map((lot: any) => (
                  <TableRow
                    key={lot.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <TableCell className="font-medium text-left">
                      {lot.lotNumber || "N/A"}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      {lot.size?.toLocaleString() || "N/A"} perch
                    </TableCell>
                    <TableCell className="text-right font-medium whitespace-nowrap">
                      {formatPrice(lot.listingPrice)}
                    </TableCell>
                    <TableCell className="text-right">
                      {lot.status === "Available" ? (
                        <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                          Available
                        </Badge>
                      ) : lot.status === "Reserved" ? (
                        <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50">
                          Reserved
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50">
                          Sold
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-medium whitespace-nowrap">
                      {formatPrice(lot.listingPrice * lot.size)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl p-6 bg-white border shadow-sm">
          <h2 className="text-base font-semibold mb-4">Overview</h2>
          <div className="w-full h-56">
            <LotsBarChart data={chartData} />
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4 text-center w-full">
            <div className="p-2 rounded-lg bg-gray-50">
              <p className="text-xs text-gray-500">Total</p>
              <p className="font-semibold text-gray-700">{lots?.length || 0}</p>
            </div>
            <div className="p-2 rounded-lg bg-green-50">
              <p className="text-xs text-gray-500">Available</p>
              <p className="font-semibold text-green-600">
                {lots?.filter((l: any) => l.status === "Available").length}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-orange-50">
              <p className="text-xs text-gray-500">Reserved</p>
              <p className="font-semibold text-orange-600">
                {lots?.filter((l: any) => l.status === "Reserved").length}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-red-50 col-span-3">
              <p className="text-xs text-gray-500">Sold</p>
              <p className="font-semibold text-red-600">
                {lots?.filter((l: any) => l.status === "Sold").length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

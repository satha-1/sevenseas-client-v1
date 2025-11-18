'use client'

import React, { useRef } from 'react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import type { LandDevelopmentInputs, LandDevelopmentResults } from '@/hooks/use-land-development-calculations'

// --- Helpers for formatting ---
const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 2 }).format(amount)
const formatNumber = (num: number) =>
  new Intl.NumberFormat('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num)

// --- Props ---
interface LandDevelopmentResultsDisplayProps {
  inputs: LandDevelopmentInputs
  results: LandDevelopmentResults
  projectName: string
  reportId: string
  mode: 'feasibility' | 'estimation' | 'comparison'
  titleMap: Record<string, string>
  typeMap: Record<string, string>
}

// --- Main Component ---
export const LandDevelopmentResultsDisplay: React.FC<LandDevelopmentResultsDisplayProps> = ({
  inputs,
  results,
  projectName,
  reportId,
  mode,
  titleMap,
  typeMap,
}) => {
  const reportRef = useRef<HTMLDivElement>(null)

  // --- PDF generator ---
  const downloadReport = async () => {
    if (!reportRef.current) return

    const logo = new Image()
    logo.src = '/New-Logo.png'
    await new Promise((resolve) => (logo.onload = resolve))
    const canvasLogo = document.createElement('canvas')
    canvasLogo.width = logo.width
    canvasLogo.height = logo.height
    const ctx = canvasLogo.getContext('2d')
    if (ctx) ctx.drawImage(logo, 0, 0)
    const logoBase64 = canvasLogo.toDataURL('image/png')

    const htmlContent = generateReportHTML(
      inputs,
      results,
      projectName,
      reportId,
      mode,
      titleMap,
      typeMap,
      logoBase64
    )

    const tempDiv = document.createElement('div')
    tempDiv.style.position = 'absolute'
    tempDiv.style.left = '-9999px'
    tempDiv.innerHTML = htmlContent
    document.body.appendChild(tempDiv)

    const canvas = await html2canvas(tempDiv, { scale: 2, useCORS: true } as any)
    document.body.removeChild(tempDiv)

    const pdf = new jsPDF('p', 'mm', 'a4')
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width
    const imgData = canvas.toDataURL('image/png')

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)

    // Add footer (page number + date)
    const date = new Date().toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' })
    const pageCount = pdf.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i)
      pdf.setFontSize(8)
      pdf.text(`Page ${i} of ${pageCount}`, pdfWidth - 25, pdf.internal.pageSize.getHeight() - 8)
      pdf.text(`Generated on: ${date}`, 10, pdf.internal.pageSize.getHeight() - 8)
    }

    const safeName = projectName.replace(/[^\w\s-]/g, '').replace(/\s+/g, '_')
    pdf.save(`${safeName || 'Land_Development_Report'}.pdf`)
  }

  // --- UI ---
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={downloadReport}
          className="px-4 py-2 bg-yellow-400 text-black font-semibold rounded-lg shadow-md hover:bg-yellow-300 transition"
        >
          Download PDF Report
        </button>
      </div>

      {/* Results cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <ResultCard label="Total Land Cost" value={formatCurrency(results.totalLandCost)} />
        <ResultCard label="Land Development Expenses" value={formatCurrency(results.totalLandDevelopmentExpenses)} />
        <ResultCard label="Sellable Area" value={`${formatNumber(results.sellableExtent)} Perch`} />
        <ResultCard label="Selling Price Total" value={formatCurrency(results.sellingPriceTotal)} />
        <ResultCard label="After Discount Sale Income" value={formatCurrency(results.afterDiscountSaleIncome)} />
        <ResultCard label="Total Net Profit" value={formatCurrency(results.totalNetProfit)} highlight />
        <ResultCard label="ROI" value={`${formatNumber(results.returnOnInvestment)}%`} />
        <ResultCard label="Profit Margin" value={`${formatNumber(results.profitMargin)}%`} />
        <ResultCard label="Cost per Perch Developed" value={formatCurrency(results.costPerPerchDeveloped)} />
      </div>

      {/* Hidden ref for PDF generation */}
      <div ref={reportRef} style={{ position: 'absolute', top: 0, left: 0, opacity: 0, pointerEvents: 'none' }} />
    </div>
  )
}

// --- Small Card component ---
const ResultCard = ({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) => (
  <div
    className={`p-4 rounded-2xl border shadow-sm transition ${
      highlight
        ? 'bg-yellow-100 border-yellow-400 text-black font-semibold'
        : 'bg-white border-gray-200 hover:shadow-md'
    }`}
  >
    <div className="text-sm text-gray-600">{label}</div>
    <div className="text-lg font-bold mt-1">{value}</div>
  </div>
)

// --- HTML template for PDF ---
const generateReportHTML = (
  inputs: LandDevelopmentInputs,
  results: LandDevelopmentResults,
  projectName: string,
  reportId: string,
  mode: 'feasibility' | 'estimation' | 'comparison',
  titleMap: Record<string, string>,
  typeMap: Record<string, string>,
  logoBase64: string
) => `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Sevenseas Real Estate - Report</title>
<style>
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Segoe UI', 'Calibri', 'Arial', sans-serif; color: #343434; background: #fff; line-height: 1.3; font-size: 12px; }
.page-container { width: 210mm; height: 297mm; margin: 0 auto; background: #fff; padding: 8mm; display: flex; flex-direction: column; }
.header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #E6B31E; padding-bottom: 6px; margin-bottom: 6px; }
.logo-container { display: flex; align-items: center; gap: 6px; }
.logo { width: 75px; height: 50px; object-fit: contain; }
.company-name h1 { margin: 0; font-size: 16px; font-weight: 600; }
.company-name p { margin: 1px 0 0 0; font-size: 10px; font-weight: 500; color: #E6B31E; }
.header-badge { background: #343434; color: #FCFAF1; padding: 6px 10px; border-radius: 4px; text-align: center; font-size: 11px; border: 1px solid #E6B31E; }
.header-badge p { margin: 0; font-weight: bold; }
.header-badge em { font-style: normal; font-size: 10px; display: block; margin-top: 1px; opacity: 0.9; }
.title { text-align: center; background: #343434; color: #FCFAF1; padding: 8px 10px; margin: 8px 0 6px 0; font-weight: bold; font-size: 13px; border-radius: 3px; border: 2px solid #E6B31E; }
.section-title { background: #E6B31E; color: #343434; text-align: center; padding: 6px 8px; margin: 6px 0 4px 0; font-weight: bold; font-size: 11px; border-radius: 2px; }
table { width: 100%; border-collapse: collapse; margin-bottom: 6px; font-size: 10px; border: 1px solid #CACACA; }
table, th, td { border: 1px solid #CACACA; }
th { background-color: #343434; color: #FCFAF1; font-weight: bold; text-align: center; padding: 5px; font-size: 10px; }
td { padding: 4px 6px; font-size: 10px; vertical-align: middle; }
td.num { text-align: right; font-family: 'Consolas', monospace; }
.highlight-row { background-color: #FFF4CC; font-weight: bold; }
.footer { margin-top: auto; font-size: 11px; }
.contact-bar { background-color: #343434; color: #FCFAF1; padding: 6px 8px; text-align: center; border-radius: 4px; margin: 8px 0; font-size: 10px; line-height: 1.2; border: 1px solid #E6B31E; }
.disclaimer { font-size: 9px; margin-top: 4px; display: flex; justify-content: space-between; color: #343434; }
</style>
</head>
<body>
<div class="page-container">

  <!-- Header -->
  <div class="header">
    <div class="logo-container">
      <img class="logo" src="${logoBase64}" alt="Seven Seas Logo" />
      <div class="company-name">
        <h1>Sevenseas</h1>
        <p>Residence (Pvt) Ltd</p>
      </div>
    </div>
    <div class="header-badge">
      <p>Sevenseas Real Estate</p>
      <em>${typeMap[mode]}</em>
    </div>
  </div>

  <!-- Title -->
  <div class="title">${titleMap[mode]} - ${projectName}</div>

  <!-- Project Info & Land -->
  <div class="section-title">Project Information & Land Allocation</div>
  <table>
    <tbody>
      <tr><td><strong>Project Location</strong></td><td>${inputs.projectLocation}</td></tr>
      <tr><td><strong>Total Land Extent</strong></td><td class="num">${formatNumber(inputs.landExtent)}</td></tr>
      <tr><td>Non-Saleable Area</td><td class="num">${formatNumber(results.nonSaleableExtent)}</td></tr>
      <tr><td>Common Reserve Area</td><td class="num">${formatNumber(results.commonReserveArea)}</td></tr>
      <tr class="highlight-row"><td><strong>Sellable Area</strong></td><td class="num">${formatNumber(results.sellableExtent)}</td></tr>
    </tbody>
  </table>

  <!-- Cost Structure -->
  <div class="section-title">Comprehensive Cost Structure</div>
  <table>
    <tbody>
      <tr><td>Total Land Development Expenses</td><td class="num">${formatCurrency(results.totalLandDevelopmentExpenses)}</td></tr>
      <tr><td>Total Land Cost</td><td class="num">${formatCurrency(results.totalLandCost)}</td></tr>
      <tr><td>Selling Price Total</td><td class="num">${formatCurrency(results.sellingPriceTotal)}</td></tr>
      <tr><td>After Discount Sale Income</td><td class="num">${formatCurrency(results.afterDiscountSaleIncome)}</td></tr>
      <tr class="highlight-row"><td>Total Net Profit</td><td class="num">${formatCurrency(results.totalNetProfit)}</td></tr>
      <tr class="highlight-row"><td>ROI</td><td class="num">${formatNumber(results.returnOnInvestment)}%</td></tr>
      <tr class="highlight-row"><td>Profit Margin</td><td class="num">${formatNumber(results.profitMargin)}%</td></tr>
      <tr><td>Cost per Perch Developed</td><td class="num">${formatCurrency(results.costPerPerchDeveloped)}</td></tr>
    </tbody>
  </table>

  <!-- Footer -->
  <div class="footer">
    <div class="contact-bar">
      <strong>HEAD OFFICE:</strong> No 387B, Vipulasara Mawatha, Hokandara South, Hokandara<br>
      <strong>BRANCH OFFICE:</strong> No 387, Athurugiriya Road, Hokandara North, Hokandara, Malabe<br>
      <strong>Contact:</strong> 0777 877 666 | 0777 15 555 | 070 3777 000 | 070 3777 666 | 0117 655 566<br>
      <strong>Email:</strong> sevenseasresidence@outlook.com | info@sevenseasislands.lk | <strong>Web:</strong> www.sevenseasislands.lk
    </div>
  </div>

</div>
</body>
</html>
`

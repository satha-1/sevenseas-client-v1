"use client"

import { MobileNav } from "@/components/mobile-nav"
import { UserNav } from "@/components/user-nav"
import { SiteAnalysis } from '@/components/reports/feasibility/site-analysis'
import { SiteAnalysisPlaceholder } from '@/components/reports/feasibility/site-analysis-placeholder'
import { SiteList } from '@/components/reports/feasibility/site-list'
import { RoleGuard } from '@/components/role-guard'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  useLandDevelopmentCalculations,
  type LandDevelopmentInputs
} from '@/hooks/use-land-development-calculations'
import { useSites } from '@/hooks/use-sites'
import { useState } from 'react'

const reportTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sevenseas Real Estate - Feasibility Report</title>
  <style>
    @page {
      size: A4;
      margin: 0;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: 'Segoe UI', 'Calibri', 'Arial', sans-serif;
      color: #1a1a1a;
      background-color: #ffffff;
      line-height: 1.15;
      margin: 0;
      padding: 0;
    }

    .page-container {
      width: 210mm;
      height: 297mm;
      margin: 0;
      background: white;
      padding: 6mm 8mm;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
    }

    /* Header */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #1e3a8a;
      padding-bottom: 4px;
      margin-bottom: 4px;
    }

    .logo-container {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .logo {
      width: 40px;
      height: 40px;
      object-fit: contain;
    }

    .company-name {
      color: #1e40af;
    }

    .company-name h1 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      letter-spacing: -0.5px;
      line-height: 1;
    }

    .company-name p {
      margin: 2px 0 0 0;
      font-size: 8px;
      color: #64748b;
      font-weight: 500;
      line-height: 1;
    }

    .header-badge {
      background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
      color: white;
      padding: 5px 10px;
      border-radius: 3px;
      text-align: center;
    }

    .header-badge p {
      margin: 0;
      font-size: 8px;
      font-weight: 600;
      letter-spacing: 0.2px;
      line-height: 1.2;
    }

    .header-badge em {
      font-style: normal;
      font-size: 7px;
      opacity: 0.9;
      display: block;
      margin-top: 2px;
      line-height: 1;
    }

    /* Report Metadata */
    .report-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 3px 0;
      font-size: 7px;
      color: #64748b;
      border-bottom: 1px solid #e2e8f0;
      margin-bottom: 3px;
    }

    .report-id {
      font-family: 'Consolas', monospace;
      font-weight: 600;
      color: #475569;
    }

    /* Title */
    .title {
      text-align: center;
      background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
      color: white;
      padding: 5px 8px;
      margin: 4px 0;
      font-weight: 600;
      font-size: 11px;
      letter-spacing: 0.3px;
      border-radius: 2px;
      line-height: 1.2;
    }

    /* Section Headers */
    .section-title {
      background: linear-gradient(to right, #e0e7ff 0%, #f8fafc 100%);
      text-align: center;
      font-weight: 600;
      font-size: 8px;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      color: #1e40af;
      border-left: 3px solid #2563eb;
      padding: 3px 6px;
      margin: 3px 0 2px 0;
      line-height: 1.2;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 4px;
      font-size: 7px;
      background-color: #ffffff;
      border: 1px solid #e2e8f0;
    }

    table, th, td {
      border: 1px solid #e2e8f0;
    }

    th, td {
      padding: 3px 5px;
      vertical-align: middle;
      line-height: 1.2;
    }

    th {
      background: linear-gradient(to bottom, #dbeafe 0%, #e0e7ff 100%);
      text-align: center;
      font-weight: 600;
      font-size: 7px;
      color: #1e40af;
      text-transform: uppercase;
      letter-spacing: 0.2px;
    }

    td {
      font-size: 7px;
      color: #334155;
    }

    td:first-child {
      font-weight: 500;
      color: #1e293b;
    }

    td strong {
      font-weight: 600;
      color: #1e293b;
    }

    .num {
      text-align: right;
      font-family: 'Consolas', 'Courier New', monospace;
      font-weight: 500;
      color: #1e293b;
    }

    .category-row {
      background: linear-gradient(to right, #3b82f6 0%, #60a5fa 100%);
      color: white;
      font-weight: 600;
      text-align: left;
    }

    .category-row td {
      vertical-align: middle;
      padding: 3px 5px;
      color: white;
      font-size: 7px;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .subtotal-row {
      background: linear-gradient(to right, #1e40af 0%, #2563eb 100%);
      color: white;
      font-weight: 700;
    }

    .subtotal-row td {
      vertical-align: middle;
      padding: 4px 5px;
      color: white;
      font-size: 7.5px;
    }

    .highlight-row {
      background-color: #eff6ff;
    }

    /* Footer */
    .footer {
      margin-top: auto;
      padding-top: 4px;
    }

    .date-section {
      text-align: right;
      margin: 3px 0 4px 0;
      font-size: 7px;
    }

    .date-section p {
      margin: 1px 0;
      color: #1e293b;
      font-weight: 600;
      line-height: 1.2;
    }

    .date-section small {
      font-size: 6px;
      color: #64748b;
      font-weight: 500;
      line-height: 1;
    }

    .contact-bar {
      background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);
      color: white;
      padding: 5px 6px;
      text-align: center;
      border-radius: 2px;
      margin: 4px 0;
      font-size: 6px;
      line-height: 1.4;
    }

    .contact-bar strong {
      font-weight: 600;
      color: #dbeafe;
    }

    .disclaimer {
      font-size: 6px;
      margin-top: 3px;
      border-top: 1px solid #e2e8f0;
      padding-top: 3px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #64748b;
      line-height: 1.2;
    }

    .disclaimer div:last-child {
      font-family: 'Consolas', monospace;
      font-weight: 600;
      color: #475569;
    }
    /* Print Styles */
    @media print {
      body {
        margin: 0;
        padding: 0;
        background-color: #ffffff;
      }
      
      .page-container {
        width: 210mm;
        height: 297mm;
        margin: 0;
        box-shadow: none;
        page-break-after: always;
      }
    }
  </style>
</head>
<body>
  <div class="page-container">

    <!-- Header -->
    <div class="header">
      <div class="logo-container">
        <img class="logo" src="data:image/png;base64,LOGO_BASE64" alt="Seven Seas Logo" />
        <div class="company-name">
          <h1>sevenseas</h1>
          <p>Residence (Pvt) Ltd</p>
        </div>
      </div>
      <div class="header-badge">
        <p>Sevenseas Real Estate</p>
        <em>Feasibility Analysis</em>
      </div>
    </div>

    <!-- Report Metadata -->
    <div class="report-meta">
      <div class="report-id">Report ID: {{ReportID}}</div>
      <div><strong>Issue Date:</strong> {{ReportDate}}</div>
    </div>

    <!-- Title -->
    <div class="title">PROJECT FEASIBILITY REPORT - {{ProjectName}}</div>

    <!-- Project Details -->
    <div class="section-title">Project Information</div>
    <table>
      <tr><td><strong>Project Name</strong></td><td>{{ProjectName}}</td></tr>
      <tr><td><strong>Location</strong></td><td>{{ProjectLocation}}</td></tr>
      <tr><td><strong>Category</strong></td><td>{{ProjectCategory}}</td></tr>
      <tr><td><strong>Total Land Extent</strong></td><td>{{TotalLandExtent}} perch</td></tr>
        <tr><td><strong>Non Salable Area</strong></td><td>{{NonSalableArea}} perch</td></tr>
        <tr><td><strong>Common Reserve Area</strong></td><td>{{CommonReserveArea}} perch</td></tr>
        <tr><td><strong>Salable Area</strong></td><td>{{SalableArea}} perch</td></tr>
          </table>

    <!-- Cost Breakdown -->
    <div class="section-title">Comprehensive Cost Structure</div>
    <table>
      <thead>
        <tr>
          <th style="text-align: left;">Category / Item</th>
          <th style="width: 18%;">Type</th>
          <th style="width: 22%;">Amount (LKR)</th>
          <th style="width: 12%;">% Share</th>
        </tr>
      </thead>
      <tbody>
        <tr class="category-row"><td colspan="3">COST OF PURCHASE</td></tr>
        <tr><td>Cost of Purchase</td><td class="num">{{CostOfPurchase}}</td><td class="num">{{CostOfPurchasePercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">DEVELOPMENT COST</td></tr>
        <tr><td>Development Cost</td><td class="num">{{DevelopmentCost}}</td><td class="num">{{DevelopmentCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">APPROVAL & SURVEY</td></tr>
        <tr><td>Approval and Survey Cost</td><td class="num">{{ApprovalSurveyCost}}</td><td class="num">{{ApprovalSurveyCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">UTILITIES</td></tr>
        <tr><td>Utilities Cost</td><td class="num">{{UtilitiesCost}}</td><td class="num">{{UtilitiesCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">TRAVELLING</td></tr>
        <tr><td>Travelling Cost</td><td class="num">{{TravellingCost}}</td><td class="num">{{TravellingCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">SALES & ADVERTISING</td></tr>
        <tr><td>Sales & Advertising Cost</td><td class="num">{{SalesAdvertisingCost}}</td><td class="num">{{SalesAdvertisingCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">ADMIN & OPERATIONAL</td></tr>
        <tr><td>Admin Cost</td><td class="num">{{AdminCost}}</td><td class="num">{{AdminCostPercentage}}%</td></tr>

        <tr class="category-row"><td colspan="3">GOVERNMENT TAX & LEVY</td></tr>
        <tr><td>Government Tax & Levy</td><td class="num">{{GovernmentTaxLevy}}</td><td class="num">{{GovernmentTaxLevyPercentage}}%</td></tr>

        <tr class="subtotal-row"><td><strong>Total Project Cost</strong></td><td class="num"><strong>{{TotalProjectCost}}</strong></td><td class="num"><strong>100%</strong></td></tr>
      </tbody>
    </table>

    <!-- Sales & Profitability -->
    <div class="section-title">Financial Performance Analysis</div>
    <table>
      <tbody>
        <tr><td><strong>Total Sale Value</strong></td><td class="num">{{TotalSaleValue}}</td></tr>
        <tr><td><strong>Discount ({{DiscountPercentage}}%)</strong></td><td class="num">({{DiscountAmount}})</td></tr>
        <tr class="highlight-row"><td><strong>Net Sale Income (After Discount)</strong></td><td class="num"><strong>{{AfterDiscountSaleIncome}}</strong></td></tr>
        <tr class="highlight-row"><td><strong>Total Net Profit</strong></td><td class="num"><strong>{{TotalNetProfit}}</strong></td></tr>
      </tbody>
    </table>

    <!-- Key Performance Indicators -->
    <table style="margin-top: 8px;">
      <thead>
        <tr>
          <th style="text-align: left;">Key Performance Indicator</th>
          <th style="width: 30%;">Value</th>
        </tr>
      </thead>
      <tbody>
        <tr class="highlight-row"><td><strong>Return on Investment (ROI)</strong></td><td class="num"><strong>{{ROI}}%</strong></td></tr>
        <tr class="highlight-row"><td><strong>Profit Margin</strong></td><td class="num"><strong>{{ProfitMargin}}%</strong></td></tr>
        <tr><td><strong>Cost per Perch Developed</strong></td><td class="num">{{CostPerPerchDeveloped}}</td></tr>
      </tbody>
    </table>

    <!-- Footer -->
    <div class="footer">
      <div class="date-section">
        <p>{{ReportDate}}</p>
        <small>Date of Issue</small>
      </div>
      <div class="contact-bar">
        <strong>HEAD OFFICE:</strong> No 387B, Vipulasara Mawatha, Hokandara South, Hokandara<br>
        <strong>BRANCH OFFICE:</strong> No 387, Athurugiriya Road, Hokandara North, Hokandara, Malabe<br>
        <strong>Contact:</strong> 0777 877 666 | 0777 15 555 | 070 3777 000 | 070 3777 666 | 0117 655 566<br>
        <strong>Email:</strong> sevenseasresidence@outlook.com | info@sevenseasislands.lk | <strong>Web:</strong> www.sevenseasislands.lk
      </div>
      <div class="disclaimer">
        <div>This is a computer-generated feasibility report for internal assessment purposes only</div>
        <div>Report ID: {{ReportID}}</div>
      </div>
    </div>

  </div>
</body>
</html>
`;

function generateReportHTML(template: string, data: Record<string, string | number>) {
  let html = template;
  for (const key in data) {
    const regex = new RegExp(`{{${key}}}`, "g");
    html = html.replace(regex, `${data[key]}`);
  }
  return html;
}

// Function to convert image to base64
const getImageAsBase64 = (src: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0);
      const dataURL = canvas.toDataURL('image/png');
      resolve(dataURL.split(',')[1]); // Return only the base64 part
    };
    img.onerror = reject;
    img.src = src;
  });
};

async function downloadPDFReport(html: string, filename: string) {
  try {
    // Load logo as base64
    let logoBase64 = '';
    try {
      logoBase64 = await getImageAsBase64('/logo.png');
    } catch (error) {
      console.warn('Could not load logo:', error);
    }

    // Replace logo placeholder in HTML
    html = html.replace('LOGO_BASE64', logoBase64);

    // Create a temporary container for the HTML
    const container = document.createElement('div');
    container.innerHTML = html;
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.style.width = '210mm'; // Full A4 width
    container.style.height = '297mm'; // Full A4 height
    container.style.background = 'white';
    document.body.appendChild(container);

    // Import jsPDF and html2canvas dynamically
    const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
      import('jspdf'),
      import('html2canvas')
    ]);

    // Convert HTML to canvas with proper scaling
    const canvas = await html2canvas(container, {
      scale: 3, // Higher quality
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: 794, // A4 width in pixels at 96 DPI (210mm)
      windowHeight: 1123, // A4 height in pixels at 96 DPI (297mm)
    } as any);

    // Remove temporary container
    document.body.removeChild(container);

    // Create PDF
    const pdf = new jsPDF('p', 'mm', 'a4');

    const pageWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    
    const imgData = canvas.toDataURL('image/png', 1.0);
    
    // Add image to fill entire page
    pdf.addImage(
      imgData,
      'PNG',
      0,
      0,
      pageWidth,
      pageHeight,
      undefined,
      'FAST'
    );
    
    // Download the PDF
    pdf.save(filename);
  } catch (error) {
    console.error('Error generating PDF:', error);
    // Fallback to HTML download if PDF generation fails
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.replace('.pdf', '.html');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-LK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

const initialInputs: LandDevelopmentInputs = {
  projectLocation: '',
  landExtent: 0,
  nonSaleablePercentage: 0,
  totalLandPurchasingValue: 0,
  ownershipOfCompany: 0,
  constructionDevelopment: 0,
  utilitiesPayments: 0,
  salesMarketingCost: 0,
  planningApprovalsCost: 0,
  adminOperational: 0,
  commonAreaDevelopment: 0,
  governmentTaxLevy: 0,
  averageSalePricePerPerch: 0,
  discountPercentage: 0,
}

const LandDevelopmentReportPage = () => {
  const [inputs, setInputs] = useState<LandDevelopmentInputs>(initialInputs)
  const [showResults, setShowResults] = useState(false)

  const results = useLandDevelopmentCalculations(inputs)

  const handleInputChange = (field: keyof LandDevelopmentInputs, value: string | number) => {
    setInputs(prev => ({ ...prev, [field]: value }))
    // Hide results when inputs change so user needs to recalculate
    if (showResults) {
      setShowResults(false)
    }
  }

  const handleCalculate = () => {
    setShowResults(true)
  }

  const handleDownloadLandDevelopmentReport = () => {
    const reportData = {
      ProjectName: inputs.projectLocation || "Land Development Project",
      ProjectLocation: inputs.projectLocation || "N/A",
      ProjectCategory: "Land Development",
      TotalLandExtent: inputs.landExtent.toFixed(2),
      NonSalableArea: results.nonSaleableExtent.toFixed(2),
      CommonReserveArea: results.commonReserveArea.toFixed(2),
      SalableArea: results.sellableExtent.toFixed(2),
      CostOfPurchase: formatCurrency(inputs.totalLandPurchasingValue),
      CostOfPurchasePercentage: ((inputs.totalLandPurchasingValue / results.totalLandCost) * 100).toFixed(2),
      DevelopmentCost: formatCurrency(inputs.constructionDevelopment),
      DevelopmentCostPercentage: ((inputs.constructionDevelopment / results.totalLandCost) * 100).toFixed(2),
      ApprovalSurveyCost: formatCurrency(inputs.planningApprovalsCost),
      ApprovalSurveyCostPercentage: ((inputs.planningApprovalsCost / results.totalLandCost) * 100).toFixed(2),
      UtilitiesCost: formatCurrency(inputs.utilitiesPayments),
      UtilitiesCostPercentage: ((inputs.utilitiesPayments / results.totalLandCost) * 100).toFixed(2),
      TravellingCost: formatCurrency(0),
      TravellingCostPercentage: "0.00",
      SalesAdvertisingCost: formatCurrency(inputs.salesMarketingCost),
      SalesAdvertisingCostPercentage: ((inputs.salesMarketingCost / results.totalLandCost) * 100).toFixed(2),
      AdminCost: formatCurrency(inputs.adminOperational),
      AdminCostPercentage: ((inputs.adminOperational / results.totalLandCost) * 100).toFixed(2),
      GovernmentTaxLevy: formatCurrency(inputs.governmentTaxLevy),
      GovernmentTaxLevyPercentage: ((inputs.governmentTaxLevy / results.totalLandCost) * 100).toFixed(2),
      TotalProjectCost: formatCurrency(results.totalLandCost),
      TotalSaleValue: formatCurrency(results.sellingPriceTotal),
      DiscountPercentage: inputs.discountPercentage.toFixed(1),
      DiscountAmount: formatCurrency(results.sellingPriceTotal * (inputs.discountPercentage / 100)),
      AfterDiscountSaleIncome: formatCurrency(results.afterDiscountSaleIncome),
      TotalNetProfit: formatCurrency(results.totalNetProfit),
      ROI: results.returnOnInvestment.toFixed(2),
      ProfitMargin: results.profitMargin.toFixed(2),
      CostPerPerchDeveloped: formatCurrency(results.costPerPerchDeveloped),
      ReportDate: new Date().toLocaleDateString('en-GB'),
      ReportID: `LDR-${Date.now()}`,
    };

    const html = generateReportHTML(reportTemplate, reportData);
    downloadPDFReport(html, `Land-Development-Report-${Date.now()}.pdf`);
  }

  const { sites, isLoading } = useSites();
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const selectedSite = sites.find(site => site.id === selectedSiteId) || null;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2 md:gap-4">
            <div className="flex items-center">
              <MobileNav />
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <UserNav />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
      <Tabs defaultValue="estimation" className="w-full">
        {/* Make tabs horizontally scrollable on very small screens */}
        <TabsList className="mb-6 overflow-x-auto no-scrollbar">
          <div className="flex gap-2">
            <TabsTrigger value="estimation">Estimation Analysis</TabsTrigger>
            <TabsTrigger value="feasibility">Project Feasibility</TabsTrigger>
            <TabsTrigger value="comparison">Project Comparison</TabsTrigger>
          </div>
        </TabsList>

        {/* Shared layout: SiteList as a left column on md+ and stacked on small screens */}
        <TabsContent value="estimation">
          <div className="flex flex-col md:flex-row gap-6 min-h-[500px]">
            <div className="w-full md:w-80 flex-shrink-0">
              <SiteList
                sites={sites}
                selectedSiteId={selectedSiteId}
                onSelect={setSelectedSiteId}
              />
            </div>

            <RoleGuard requiredPermission={[
              { module: "analytics_reporting", submodule: "Reports", action: "view" }
            ]}
            >
              <div className="flex-1 bg-white rounded-xl border p-4 md:p-6 flex items-start justify-center min-h-[400px]">
                <div className="w-full">
                  {selectedSite ? (
                    <SiteAnalysis site={selectedSite} mode="estimation" />
                  ) : (
                    <SiteAnalysisPlaceholder />
                  )}
                </div>
              </div>
            </RoleGuard>
          </div>
        </TabsContent>

        <TabsContent value="feasibility">
          <div className="flex flex-col md:flex-row gap-6 min-h-[500px]">
            <div className="w-full md:w-80 flex-shrink-0">
              <SiteList
                sites={sites}
                selectedSiteId={selectedSiteId}
                onSelect={setSelectedSiteId}
              />
            </div>

            <RoleGuard requiredPermission={[
              { module: "analytics_reporting", submodule: "Reports", action: "view" }
            ]}
            >
              <div className="flex-1 bg-white rounded-xl border p-4 md:p-6 flex items-start justify-center min-h-[400px]">
                <div className="w-full">
                  {selectedSite ? (
                    <SiteAnalysis site={selectedSite} mode="feasibility" />
                  ) : (
                    <SiteAnalysisPlaceholder />
                  )}
                </div>
              </div>
            </RoleGuard>
          </div>
        </TabsContent>


        <TabsContent value="comparison">
          <div className="flex flex-col md:flex-row gap-6 min-h-[500px]">
            <div className="w-full md:w-80 flex-shrink-0">
              <SiteList
                sites={sites}
                selectedSiteId={selectedSiteId}
                onSelect={setSelectedSiteId}
              />
            </div>

            <RoleGuard requiredPermission={[
              { module: "analytics_reporting", submodule: "Reports", action: "view" }
            ]}
            >
              <div className="flex-1 bg-white rounded-xl border p-4 md:p-6 flex items-start justify-center min-h-[400px]">
                <div className="w-full">
                  {selectedSite ? (
                    <SiteAnalysis site={selectedSite} mode="comparison" />
                  ) : (
                    <SiteAnalysisPlaceholder />
                  )}
                </div>
              </div>
            </RoleGuard>
          </div>
        </TabsContent>
      </Tabs>
        </div>
      </main>
    </div>
  )
}

export default LandDevelopmentReportPage
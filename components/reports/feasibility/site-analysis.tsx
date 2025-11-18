import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download } from "lucide-react";
import { useProjectFeasibilityCalculations, type ProjectFeasibilityInputs, type ProjectFeasibilityResults } from "@/hooks/use-project-feasibility-calculations";
import { useSiteCosts } from "@/hooks/use-site-costs";
import type { Site } from "@/types/Site";
import React, { useEffect, useState } from "react";
import { useProjectEstimationCalculations } from "@/hooks/use-project-estimation-calculations";
import CommonResultsDisplay from "./results-display-common";
import ResultsDisplaySpecific from "./results-display-specific";
import ProjectInformationDisplay from "./project-infomation-display";
import CalculationComparison from "./calculation-comparison";
import html2pdf from 'html2pdf.js';
import { useRef } from "react";

interface SiteAnalysisProps {
    site: Site;
    mode: "estimation" | "feasibility" | "comparison";
}

// Helper functions (outside component)
function getReportTemplate(mode: "estimation" | "feasibility" | "comparison") {
  const titleMap = {
    feasibility: "PROJECT FEASIBILITY REPORT",
    estimation: "PROJECT DEVELOPMENT ESTIMATION REPORT",
    comparison: "PROJECT COST COMPARISON REPORT"
  };

  const typeMap = {
    feasibility: "Feasibility Analysis",
    estimation: "Development Estimation",
    comparison: "Cost Comparison"
  };

  return `
<!DOCTYPE html>
  <html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Sevenseas Real Estate - ${typeMap[mode]}</title>
<style>
  @page { size: A4; margin: 20mm 12mm 15mm 12mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { 
    font-family: Arial, sans-serif;
    background-color: #FFFFFF;
    color: #343434;
    padding-top: 10mm;
    padding-bottom: 10mm;
    padding-left: 12mm;
    padding-right: 12mm;
  }
  .container {
    max-width: 900px;
    margin: 0 auto;
    padding: 15px;
    background-color: #FFFFFF;
    box-shadow: 0 2px 8px rgba(52, 52, 52, 0.1);
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2px solid #E6B31E;
    padding-bottom: 10px;
    margin-bottom: 20px;
    vertical-align: middle;
  }
  .logo-container { display: flex; align-items: center; }
  .logo { width: 88px; height: 60px; margin-right: 10px; object-fit: contain; }
  .company-name h1 { margin: 0; font-size: 22px; font-weight: bold; vertical-align: middle; }
  .company-name p { margin: 0; font-size: 13px; color: #E6B31E; vertical-align: middle; }
  .slogan {
    background-color: #343434; 
    color: #FCFAF1;
    padding: 8px 14px; 
    border-radius: 5px; 
    text-align: center;
    border: 1px solid #E6B31E;
    vertical-align: middle;
  }
  .title {
    display: flex;
    justify-content: center;
    align-items: center;
    text-align: center;
    border: 2px solid #E6B31E;
    background-color: #343434;
    color: #FCFAF1;
    padding: 15px;
    margin: 20px 0;
    font-weight: bold;
    font-size: 18px;
    border-radius: 3px;
    min-height: 50px;
    line-height: 1.2;
  }

  .section-title {
    display: flex;
    justify-content: center;
    align-items: center;
    text-align: center;
    background-color: #E6B31E;
    color: #343434;
    padding: 12px 10px;
    margin: 15px 0;
    font-weight: bold;
    border-radius: 3px;
    min-height: 40px;
    line-height: 1.2;
  }
  table {
    width: 100%; 
    border-collapse: collapse; 
    margin-bottom: 15px;
    background-color: #FCFAF1;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  table, th, td { border: 1px solid #CACACA; }
  th, td {
    padding: 8px; 
    font-size: 13px;
    vertical-align: middle;
  }
  th { 
    background: #343434; 
    color: #FCFAF1;
    text-align: center; 
    font-weight: bold;
  }
  td.num { 
    text-align: left; 
    font-family: "Consolas", monospace; 
  }
  .category-row {
    background-color: #E6B31E;
    color: #343434;
    font-weight: bold;
    text-align: left;
    vertical-align: middle;
  }
  .subtotal-row {
    background-color: #CACACA;
    color: #343434;
    font-weight: bold;
    vertical-align: middle;
  }
  .footer {
    margin-top: 25px; 
    font-size: 12px;
    vertical-align: middle;
  }
  .contact-bar {
    background-color: #343434; 
    color: #FCFAF1;
    padding: 10px; 
    text-align: center;
    border-radius: 5px; 
    margin: 15px 0; 
    font-size: 12px;
    border: 2px solid #E6B31E;
    vertical-align: middle;
  }
  .disclaimer {
    font-size: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 5px;
    color: #343434;
    vertical-align: middle;
  }
  .date-section {
    text-align: right; 
    margin: 20px 0; 
    font-size: 12px;
    color: #343434;
    vertical-align: middle;
  }
  .important-note {
    font-size: 12px; 
    font-style: italic; 
    margin: 10px 0;
    color: #343434;
    padding: 8px;
    background-color: rgba(230, 179, 30, 0.1);
    border-left: 3px solid #E6B31E;
    vertical-align: middle;
  }
  .page-break { 
    page-break-before: always; 
    break-before: page;
    margin-top: 20px;
  }
  .two-column { 
    display: flex; 
    gap: 12px; 
    margin-bottom: 12px; 
    page-break-inside: avoid; 
    break-inside: avoid; 
  }
  .two-column > table { flex: 1; }
  .highlight-row { 
    background-color: #E6B31E; 
    color: #343434; 
    font-weight: bold;
  }
  .section-container {
    page-break-inside: avoid;
    break-inside: avoid;
    margin-bottom: 20px;
  }
  .section-title + table,
  .section-title + .two-column {
    page-break-before: avoid;
    break-before: avoid;
  }
  @media print { 
    body { background-color: #FCFAF1; } 
    .page-break { page-break-before: always; }
    tr:hover:not(.category-row):not(.subtotal-row) { background-color: transparent; }
    table { page-break-inside: avoid; }
    .section-title { page-break-after: avoid; }
    .two-column { page-break-inside: avoid; }
    .section-container { page-break-inside: avoid; }
  }
</style>
</head>
<body>
<div class="container">

  <!-- Header -->
  <div class="header">
    <div class="logo-container">
      <img src="/New-Logo.png" alt="Sevenseas Logo" class="logo" />
      <div class="company-name">
        <h1>sevenseas</h1>
        <p>Residence (Pvt) Ltd</p>
      </div>
    </div>
    <div class="slogan">
      <p>Sevenseas Real Estate</p>
      <p><em>${typeMap[mode]}</em></p>
    </div>
  </div>

  <!-- Title -->
  <div class="title">${titleMap[mode]} - {{ProjectName}}</div>

  <!-- Project Details -->
  <div class="section-container">
    <div class="section-title">Project Details</div>
    <div class="two-column">
      <table>
        <tbody>
          <tr><td><strong>Project Name</strong></td><td>{{ProjectName}}</td></tr>
          <tr><td><strong>Location</strong></td><td>{{ProjectLocation}}</td></tr>
          <tr><td><strong>Category</strong></td><td>{{ProjectCategory}}</td></tr>
          <tr><td><strong>Land Perch Purchasing Price</strong></td><td class="num">{{LandPerchPurchasingPrice}}</td></tr>
          <tr><td><strong>Total Land Purchasing Value</strong></td><td class="num">{{TotalLandPurchasingValue}}</td></tr>
        </tbody>
      </table>
      <table>
        <tbody>
          <tr><td><strong>Total Land Extent</strong></td><td class="num">{{TotalLandExtent}}</td></tr>
          <tr><td><strong>Non-Salable Area</td><td class="num">{{NonSalableArea}}</td></tr>
          <tr><td><strong>Common Reserve Area</td><td class="num">{{CommonReserveArea}}</td></tr>
          <tr><td><strong>Salable Area</strong></td><td class="num">{{SalableArea}}</td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Cost Breakdown -->
  <div class="section-container">
    <div class="section-title">Cost Breakdown</div>
    <table>
      <thead>
        <tr>
          <th>Category / Item</th>
          <th>Amount (LKR)</th>
          <th>% of Total</th>
          <th>Cumulative</th>
        </tr>
      </thead>
      <tbody>
        {{CostBreakdownRows}}
        <tr class="subtotal-row">
          <td><strong>Total Project Cost</strong></td><td class="num">{{TotalProjectCost}}</td><td class="num">100%</td><td class="num">{{TotalProjectCost}}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- Sales & Profitability -->
  <div class="section-container">
    <div class="section-title">Sales & Profitability</div>
    <table>
      <tbody>
        <tr><td><strong>Total Sale Value</strong></td><td class="num">{{TotalSaleValue}}</td></tr>
        <tr><td><strong>Discount ({{DiscountPercentage}}%)</strong></td><td class="num">({{DiscountAmount}})</td></tr>
        <tr><td><strong>Total Sales Proceeds</strong></td><td class="num">{{AfterDiscountSaleIncome}}</td></tr>
        <tr><td><strong>Net Profit</strong></td><td class="num">{{TotalNetProfit}}</td></tr>
        <tr><td><strong>GP Ratio</strong></td><td class="num">{{ProfitMargin}}%</td></tr>
        <tr><td><strong>NP Ratio</strong></td><td class="num">{{ROI}}%</td></tr>
        <tr><td><strong>Cost per Perch Developed</strong></td><td class="num">{{CostPerPerchDeveloped}}</td></tr>
      </tbody>
    </table>
  </div>

  ${mode === "feasibility" ? `
        <div class="section-container">
          <div class="section-title">Feasibility Analysis Summary</div>
          <table>
            <tbody>
              <tr><td><strong>Development Period</strong></td><td>{{DevelopmentPeriod}} months</td></tr>
              <tr><td><strong>Sales Period</strong></td><td>{{SalesPeriod}} months</td></tr>
              <tr><td><strong>Total Project Duration</strong></td><td>{{TotalProjectDuration}} months</td></tr>
              <tr><td><strong>Feasibility Status</strong></td><td>{{FeasibilityStatus}}</td></tr>
            </tbody>
          </table>
        </div>
      ` : mode === "estimation" ? `
        <div class="section-container">
          <div class="section-title">Estimation Details</div>
          <table>
            <tbody>
              <tr><td><strong>Cost of Purchase Per Unit</strong></td><td class="num">{{CostOfPurchasePerUnit}}</td></tr>
              <tr><td><strong>Average Development Cost Per Perch</strong></td><td class="num">{{AvgDevCostPerPerch}}</td></tr>
              <tr><td><strong>Estimated Timeline</strong></td><td>{{EstimatedTimeline}} months</td></tr>
              <tr><td><strong>Estimation Confidence Level</strong></td><td>{{ConfidenceLevel}}</td></tr>
            </tbody>
          </table>
        </div>
      ` : `
        <div class="section-container">
          <div class="section-title">Comparison Summary</div>
          <table>
            <tbody>
              <tr><td><strong>Overall Variance Percentage</strong></td><td class="num">{{VariancePercentage}}%</td></tr>
              <tr><td><strong>Total Cost Difference</strong></td><td class="num">{{CostDifference}}</td></tr>
              <tr><td><strong>ROI Difference</strong></td><td class="num">{{ROIDifference}}%</td></tr>
              <tr><td><strong>Recommended Approach</strong></td><td>{{RecommendedApproach}}</td></tr>
            </tbody>
          </table>
        </div>
      `}
  
  <div class="footer">
    <div class="important-note">
      <p>Note: This report is prepared for internal use only.</p>
    </div>
    <div class="contact-bar">
      <strong>HEAD OFFICE:</strong> No 387B, Vipulasara Mawatha, Hokandara South, Hokandara<br>
      <strong>BRANCH OFFICE:</strong> No 387, Athurugiriya Road, Hokandara North, Hokandara, Malabe<br>
      <strong>Contact:</strong> 0777 877 666 | 0777 15 555 | 070 3777 000 | 070 3777 666 | 0117 655 566<br>
      <strong>Email:</strong> sevenseasresidence@outlook.com | info@sevenseasislands.lk | <strong>Web:</strong> www.sevenseasislands.lk
    </div>
    <div class="disclaimer">
      <div>Report ID: {{ReportID}}</div>
      <div>Date of Issue: {{ReportDate}}</div>
    </div>
  </div>

</div>
</body>
</html>
  `;
}

function generateReportHTML(template: string, data: Record<string, string | number>) {
    let html = template;
    for (const key in data) {
        const regex = new RegExp(`{{${key}}}`, "g");
        html = html.replace(regex, `${data[key]}`);
    }
    return html;
};

async function downloadPDFReport(html: string, filename: string) {
  try {
      const container = document.createElement('div');
      container.innerHTML = html;
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '-9999px';
      container.style.width = '210mm';
      container.style.background = 'white';
      container.style.padding = '10mm 10mm 20mm 10mm';
      container.style.boxSizing = 'border-box';
      document.body.appendChild(container);

      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
          import('jspdf'),
          import('html2canvas')
      ]);

      // Get all section containers to check their positions
      const sections = container.querySelectorAll('.section-container');
      const pageHeight = 297; // A4 height in mm
      const pageHeightPx = (pageHeight - 20) * 3.7795; // Convert to pixels (accounting for margins)
      
      // Add page breaks before sections that would be cut off
      sections.forEach((section: Element) => {
        const rect = section.getBoundingClientRect();
        const sectionHeight = rect.height;
        const sectionTop = (section as HTMLElement).offsetTop;
        
        // Calculate which page this section starts on
        const pageNumber = Math.floor(sectionTop / pageHeightPx);
        const positionInPage = sectionTop % pageHeightPx;
        
        // If section would overflow to next page, add page break before it
        if (positionInPage + sectionHeight > pageHeightPx && positionInPage > 0) {
          const pageBreak = document.createElement('div');
          pageBreak.style.pageBreakBefore = 'always';
          pageBreak.style.breakBefore = 'page';
          pageBreak.style.height = '20mm';
          section.parentNode?.insertBefore(pageBreak, section);
        }
      });

      const canvas = await html2canvas(container, {
          useCORS: true,
          allowTaint: true,
          logging: false,
          width: container.scrollWidth,
          height: container.scrollHeight
      });

      document.body.removeChild(container);

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = 210;
      const footerHeight = 8;
      const footerY = pageHeight - footerHeight;

      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * pageWidth) / canvas.width;
      const imgData = canvas.toDataURL('image/png');

      const addFooter = (pageNum: number) => {
        pdf.setFontSize(7);
        pdf.setDrawColor(200, 200, 200);
        pdf.line(7.5, footerY + 1, 202.5, footerY + 1);
    
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Page ${pageNum}`, 7.5, footerY + 5);
        pdf.text(`${new Date().toLocaleDateString('en-GB')}`, 102.5, footerY + 5, { align: 'center' });
        pdf.text(`Sevenseas Residence (Pvt) Ltd`, 202.5, footerY + 5, { align: 'right' });
      };    

      if (imgHeight <= pageHeight - footerHeight) {
          pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
          addFooter(1);
          pdf.save(filename);
      } else {
          const canvasElement = document.createElement('canvas');
          const ctx = canvasElement.getContext('2d');
          const img = new Image();

          if (!ctx) {
              console.error('Could not get canvas context');
              pdf.save(filename);
              return;
          }

          img.onload = () => {
              let yPosition = 0;
              let pageNumber = 0;

              const pixelsPerMM = canvas.height / imgHeight;
              const pageHeightPixels = (pageHeight - footerHeight) * pixelsPerMM;

              while (yPosition * pixelsPerMM < canvas.height) {
                  if (pageNumber > 0) {
                      pdf.addPage();
                  }

                  const remainingPixels = canvas.height - (yPosition * pixelsPerMM);
                  const sectionHeightPixels = Math.min(pageHeightPixels, remainingPixels);

                  canvasElement.width = canvas.width;
                  canvasElement.height = sectionHeightPixels;

                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(0, 0, canvasElement.width, canvasElement.height);

                  ctx.drawImage(
                      canvas,
                      0, yPosition * pixelsPerMM,
                      canvas.width, sectionHeightPixels,
                      0, 0,
                      canvasElement.width, sectionHeightPixels
                  );

                  const sectionImgData = canvasElement.toDataURL('image/png');
                  const sectionHeightMM = sectionHeightPixels / pixelsPerMM;

                  pdf.addImage(
                      sectionImgData,
                      'PNG',
                      0,
                      0,
                      imgWidth,
                      sectionHeightMM
                  );

                  addFooter(pageNumber + 1);

                  yPosition += pageHeight - footerHeight;
                  pageNumber++;
              }

              pdf.save(filename);
          };

          img.src = imgData;
      }
  } catch (error) {
      console.error('Error generating PDF:', error);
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


const reportData = {
  ProjectName: "Sample Project",
  ProjectLocation: "Colombo",
  ProjectCategory: "Residential",
  LandPerchPurchasingPrice: "LKR 1,000,000.00",
  TotalLandPurchasingValue: "LKR 10,000,000.00",
  TotalLandExtent: "10.00",
  NonSalableArea: "2.00",
  CommonReserveArea: "1.00",
  SalableArea: "7.00",
  CostBreakdownRows: "<tr><td>Item 1</td><td class='num'>LKR 500,000.00</td><td class='num'>5%</td><td class='num'>LKR 500,000.00</td></tr>",
  TotalProjectCost: "LKR 10,000,000.00",
  TotalSaleValue: "LKR 15,000,000.00",
  DiscountPercentage: "5.0",
  DiscountAmount: "LKR 750,000.00",
  AfterDiscountSaleIncome: "LKR 14,250,000.00",
  TotalNetProfit: "LKR 4,250,000.00",
  ROI: "42.50",
  ProfitMargin: "28.33",
  CostPerPerchDeveloped: "LKR 1,428,571.43",
  ReportDate: new Date().toLocaleDateString('en-GB'),
  ReportID: `SFR-${Date.now()}`,
  // Mode-specific fields
  DevelopmentPeriod: "12",
  SalesPeriod: "6",
  TotalProjectDuration: "18",
  FeasibilityStatus: "FEASIBLE"
};

const formatCurrencyPlain = (amount: number) => {
    return amount.toLocaleString('en-LK', {
        style: 'currency',
        currency: 'LKR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

const num = (v: any) => (typeof v === "number" ? v : Number(v) || 0);

export const SiteAnalysis: React.FC<SiteAnalysisProps> = ({ site, mode }) => {
    const { costs, loading: costsLoading } = useSiteCosts(site.id);
    const [showResults, setShowResults] = useState(false);

    const [inputs, setInputs] = useState<ProjectFeasibilityInputs>({
        projectName: site.name || "",
        projectLocation: site.address || "",
        implementedDate: site.createdAt ? new Date(site.createdAt).toISOString().split('T')[0] : "",
        category: "",
        developmentPeriod: 0,
        salesPeriod: 0,
        landExtent: site.landExtent || site.size || 0,
        nonSaleable: site.nonSaleable || 0,
        ownershipOfCompany: site.ownership || 0,
        costOfCapital: 0,
        feasibility: {
            costOfPurchase: 0,
            developmentCost: 0,
            approvalSurveyCost: 0,
            utilitiesCost: 0,
            travellingCost: 0,
            salesAdvertisingCost: 0,
            adminCost: 0,
            governmentTaxLevy: 0,
        },
        estimation: {
            costOfPurchase: 0,
            developmentCost: 0,
            approvalSurveyCost: 0,
            utilitiesCost: 0,
            travellingCost: 0,
            salesAdvertisingCost: 0,
            adminCost: 0,
            governmentTaxLevy: 0,
        },
        totalLandPurchasingValue: site.totalLandPurchasingValue || 0,
        landPerchPurchasingPrice: 0,
        averageSalePricePerPerch: site.avgSalePricePerPerch || 0,
        discountPercentage: site.discountPercentage || 0,
    });

    useEffect(() => {
        setInputs({
            projectName: site.name || "",
            projectLocation: site.address || "",
            implementedDate: site.createdAt ? new Date(site.createdAt).toISOString().split('T')[0] : "",
            category: "",
            developmentPeriod: 0,
            salesPeriod: 0,
            landExtent: site.landExtent || site.size || 0,
            nonSaleable: site.nonSaleable || 0,
            ownershipOfCompany: site.ownership || 0,
            costOfCapital: 0,
            feasibility: {
                costOfPurchase: 0,
                developmentCost: 0,
                approvalSurveyCost: 0,
                utilitiesCost: 0,
                travellingCost: 0,
                salesAdvertisingCost: 0,
                adminCost: 0,
                governmentTaxLevy: 0,
            },
            estimation: {
                costOfPurchase: 0,
                developmentCost: 0,
                approvalSurveyCost: 0,
                utilitiesCost: 0,
                travellingCost: 0,
                salesAdvertisingCost: 0,
                adminCost: 0,
                governmentTaxLevy: 0,
            },
            totalLandPurchasingValue: site.totalLandPurchasingValue || 0,
            landPerchPurchasingPrice: 0,
            averageSalePricePerPerch: site.avgSalePricePerPerch || 0,
            discountPercentage: site.discountPercentage || 0,
        });

        setShowResults(false);
    }, [site.id, site.name, site.address, site.landExtent, site.size, site.nonSaleable, site.ownership, site.totalLandPurchasingValue, site.avgSalePricePerPerch, site.discountPercentage, site.createdAt]);

    const feasibilityResults = useProjectFeasibilityCalculations(inputs);
    const estimationResults = useProjectEstimationCalculations(inputs);

    const handleCalculate = () => {

        const zero = {
            costOfPurchase: 0,
            developmentCost: 0,
            approvalSurveyCost: 0,
            utilitiesCost: 0,
            travellingCost: 0,
            salesAdvertisingCost: 0,
            adminCost: 0,
            governmentTaxLevy: 0,
        };

        const FEAS_MAP: Record<string, keyof typeof zero> = {
            "COST OF PURCHASE": "costOfPurchase",
            "DEVELOPMENT COST": "developmentCost",
            "APPROVAL & SURVEY COST": "approvalSurveyCost",
            "UTILITIES": "utilitiesCost",
            "TRAVELLING": "travellingCost",
            "COST OF SALES / ADVERTISING": "salesAdvertisingCost",
            "COST OF ADMIN": "adminCost",
            "GOVERNMENT TAX & LEVY": "governmentTaxLevy"
        };

        const feasibilityTotals = (costs ?? []).reduce((acc, c) => {
            const key = FEAS_MAP[c?.costCategory as string];
            if (key) acc[key] += num(c?.amount);
            return acc;
        }, { ...zero });

        const estimationTotals = (site?.developmentCost ?? []).reduce((acc, c) => {
            const key = FEAS_MAP[(c as any)?.category as string];
            if (key) acc[key] += num((c as any)?.amount);
            return acc;
        }, { ...zero });

        setInputs(prev => ({
            ...prev,
            feasibility: {
                ...prev.feasibility,
                ...feasibilityTotals,
            },
            estimation: {
                ...prev.estimation,
                ...estimationTotals,
            },
        }));

        setShowResults(true);
    };

    const handleDownloadReport = () => {
      let costBreakdownRows = '';
      let comparisonCostRows = '';
      let comparisonFinancialRows = '';
      let currentCategory = '';
      let cumulative = 0;
    
      // --- FEASIBILITY / ESTIMATION ---
      if (mode !== "comparison") {
        const devCosts = mode === "feasibility" ? costs ?? [] : site.developmentCost ?? [];
    
        cumulative = 0;
        devCosts.forEach((cost: any) => {
          if (cost.category !== currentCategory) {
            currentCategory = cost.category;
            costBreakdownRows += `<tr class="category-row"><td colspan="4">${currentCategory}</td></tr>`;
          }
          cumulative += Number(cost.amount) || 0;
          const percentage = feasibilityResults.totalProjectCost > 0
            ? ((Number(cost.amount) || 0) / feasibilityResults.totalProjectCost) * 100
            : 0;
    
          costBreakdownRows += `
            <tr>
              <td>${cost.type || cost.subCategory || "Item"}</td>
              <td class="num">${formatCurrencyPlain(Number(cost.amount) || 0)}</td>
              <td class="num">${percentage.toFixed(1)}%</td>
              <td class="num">${formatCurrencyPlain(cumulative)}</td>
            </tr>`;
        });
      }
    
      // --- COMPARISON ---
      if (mode === "comparison") {
        const FEAS_MAP: Record<string, keyof ProjectFeasibilityResults> = {
          "Cost of Purchase": "costOfPurchaseAmount",
          "Development Cost": "developmentCostAmount",
          "Approval & Survey Cost": "approvalSurveyCostAmount",
          "Utilities": "utilitiesCostAmount",
          "Travelling": "travellingCostAmount",
          "Sales & Advertising": "salesAdvertisingCostAmount",
          "Admin": "adminCostAmount",
          "Government Tax & Levy": "governmentTaxLevyCostAmount",
        };
    
        const categories = Object.keys(FEAS_MAP);
    
        const getRawAmount = (results: ProjectFeasibilityResults, cat: string) => {
          const key = FEAS_MAP[cat];
          return key ? results[key] : 0;
        };
    
        categories.forEach(cat => {
          const feasAmount = getRawAmount(feasibilityResults, cat);
          const estAmount = getRawAmount(estimationResults, cat);
          const diff = feasAmount - estAmount;
    
          comparisonCostRows += `
            <tr>
              <td>${cat}</td>
              <td class="num">${formatCurrencyPlain(feasAmount)}</td>
              <td class="num">${formatCurrencyPlain(estAmount)}</td>
              <td class="num">${diff >= 0 ? '+' : ''}${formatCurrencyPlain(diff)}</td>
            </tr>`;
        });
    
        // Financial Metrics
        const metrics = [
          { name: "Total Project Cost", feas: feasibilityResults.totalProjectCost, est: estimationResults.totalProjectCost },
          { name: "Total Sale Value", feas: feasibilityResults.totalSellingPrice, est: estimationResults.totalSellingPrice },
          { name: "Net Profit", feas: feasibilityResults.totalNetProfit, est: estimationResults.totalNetProfit },
          { name: "ROI (%)", feas: feasibilityResults.returnOnInvestment, est: estimationResults.returnOnInvestment },
          { name: "Profit Margin (%)", feas: feasibilityResults.profitMargin, est: estimationResults.profitMargin },
          { name: "Cost per Perch Developed", feas: feasibilityResults.costPerPerchDeveloped, est: estimationResults.costPerPerchDeveloped },
        ];
    
        metrics.forEach(metric => {
          const diff = metric.feas - metric.est;
          comparisonFinancialRows += `
            <tr>
              <td>${metric.name}</td>
              <td class="num">${formatCurrencyPlain(metric.feas)}</td>
              <td class="num">${formatCurrencyPlain(metric.est)}</td>
              <td class="num">${diff >= 0 ? '+' : ''}${formatCurrencyPlain(diff)}</td>
            </tr>`;
        });
      }
    
      // --- Assemble Report Data ---
      const reportData: Record<string, string | number> = {
        ProjectName: inputs.projectName || "Site Project",
        ProjectLocation: inputs.projectLocation || "N/A",
        ProjectCategory: inputs.category || "Site Development",
        LandPerchPurchasingPrice: formatCurrencyPlain(feasibilityResults.landPerchPurchasingPrice),
        TotalLandPurchasingValue: formatCurrencyPlain(inputs.totalLandPurchasingValue),
        TotalLandExtent: inputs.landExtent.toFixed(2),
        NonSalableArea: feasibilityResults.nonSaleableExtent.toFixed(2),
        CommonReserveArea: feasibilityResults.commonReserveArea.toFixed(2),
        SalableArea: feasibilityResults.sellableExtent.toFixed(2),
        CostBreakdownRows: costBreakdownRows,
        ComparisonCostRows: comparisonCostRows,
        ComparisonFinancialRows: comparisonFinancialRows,
        TotalProjectCost: formatCurrencyPlain(feasibilityResults.totalProjectCost),
        TotalSaleValue: formatCurrencyPlain(feasibilityResults.totalSellingPrice),
        DiscountPercentage: inputs.discountPercentage.toFixed(1),
        DiscountAmount: formatCurrencyPlain(feasibilityResults.totalSellingPrice * (inputs.discountPercentage / 100)),
        AfterDiscountSaleIncome: formatCurrencyPlain(feasibilityResults.afterDiscountSaleIncome),
        TotalNetProfit: formatCurrencyPlain(feasibilityResults.totalNetProfit),
        ROI: feasibilityResults.returnOnInvestment.toFixed(2),
        ProfitMargin: feasibilityResults.profitMargin.toFixed(2),
        CostPerPerchDeveloped: formatCurrencyPlain(feasibilityResults.costPerPerchDeveloped),
        ReportDate: new Date().toLocaleDateString('en-GB'),
        ReportID: `SFR-${Date.now()}`,
      };
    
      // Mode-specific fields
      if (mode === "feasibility") {
        Object.assign(reportData, {
          DevelopmentPeriod: inputs.developmentPeriod,
          SalesPeriod: inputs.salesPeriod,
          TotalProjectDuration: inputs.developmentPeriod + inputs.salesPeriod,
          FeasibilityStatus: feasibilityResults.totalNetProfit > 0 ? "FEASIBLE" : "NOT FEASIBLE"
        });
      } else if (mode === "estimation") {
        Object.assign(reportData, {
          CostOfPurchasePerUnit: formatCurrencyPlain(feasibilityResults.costOfPurchaseAmount / (inputs.landExtent || 1)),
          AvgDevCostPerPerch: formatCurrencyPlain(feasibilityResults.developmentCostAmount / (inputs.landExtent || 1)),
          EstimatedTimeline: inputs.developmentPeriod + inputs.salesPeriod,
          ConfidenceLevel: "High"
        });
      } else if (mode === "comparison") {
        const costDiff = feasibilityResults.totalProjectCost - estimationResults.totalProjectCost;
        const roiDiff = feasibilityResults.returnOnInvestment - estimationResults.returnOnInvestment;
        const variance = (Math.abs(costDiff) / ((feasibilityResults.totalProjectCost + estimationResults.totalProjectCost) / 2)) * 100;
        Object.assign(reportData, {
          VariancePercentage: variance.toFixed(2),
          CostDifference: formatCurrencyPlain(costDiff),
          ROIDifference: roiDiff.toFixed(2),
          RecommendedApproach: costDiff > 0 ? "Use Estimation (Lower Cost)" : "Use Feasibility (Higher Cost)"
        });
      }
    
      const html = generateReportHTML(getReportTemplate(mode), reportData);
      downloadPDFReport(
        html,
        `Site-${mode.charAt(0).toUpperCase() + mode.slice(1)}-Report-${site.name}-${Date.now()}.pdf`
      );
    };
       
     

const resultsRef = useRef<HTMLDivElement | null>(null);

useEffect(() => {
  if (showResults && resultsRef.current) {
    resultsRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
  }
}, [showResults]);

    return (
        <div className="h-full w-full p-6">
            <ScrollArea className="h-full">
                <div className="space-y-6">
                    <div className="text-center space-y-2">
                        <h2 className="text-2xl font-bold">{mode === "feasibility" ? `Project Feasibility Calculator` : mode === "estimation" ? `Project Development Calculator` : `Cost Comparison`}</h2>
                        <p className="text-muted-foreground">{site.name} - {site.city}</p>
                    </div>

                    <ProjectInformationDisplay inputs={inputs} site={site} mode={mode} />

                    <div className="flex justify-center gap-4">
                        <Button onClick={handleCalculate} size="lg">
                            {mode === "feasibility" ? `Calculate Project Feasibility` : mode === "estimation" ? `Calculate Project Estimation` : `Calculate Cost Comparison`}
                        </Button>
                    </div>

                    {showResults && (
                      <div ref={resultsRef} className="space-y-6 mt-5">
                        <CommonResultsDisplay inputs={inputs} results={feasibilityResults} />

                        {mode === "estimation" && <ResultsDisplaySpecific results={estimationResults} type="Estimation" />}

                        {mode === "feasibility" && <ResultsDisplaySpecific results={feasibilityResults} type="Feasibility" />}

                        {mode === "comparison" && <CalculationComparison feasibilityResults={feasibilityResults} estimationResults={estimationResults} />}

                        <div className="flex justify-center">
                            <Button onClick={handleDownloadReport} variant="outline" size="lg">
                                <Download className="w-full h-4 mr-2" />
                                Download PDF Report
                            </Button>
                        </div>
                      </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};
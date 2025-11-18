import { format } from "date-fns"
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import toast from "react-hot-toast"

const logo = '/New-Logo.png';
const backgroundImage = '/backgroundQA.png';

// Prepare a normalized quotation object with required fields for download
const prepareQuotationData = (agreement: any) => {
  const quotationNumber = agreement?.id || `Q-${Date.now().toString(36).toUpperCase()}`
  const issueDate = agreement?.createdAt ? new Date(agreement.createdAt) : new Date()
  const buyer = agreement?.buyerId || {}
  const site = agreement?.siteId || {}
  const lots = agreement?.lotIds || []
  const installments = agreement?.installments || []
  const totalPayment = agreement?.totalPayment || 0
  const downPayment = agreement?.downPayment || 0
  const preparedBy = typeof agreement.createdBy === 'string' ? agreement.createdBy : agreement.createdBy?.name || ''
  const averagePricePerPerch = agreement.averagePricePerPerch || 0;
  const discountAmount = agreement.discountAmount || 0;
  
  return {
    quotationNumber,
    issueDate,
    buyer,
    site,
    lots,
    installments,
    totalPayment,
    downPayment,
    preparedBy,
    notes: agreement?.notes || '',
    averagePricePerPerch,
    discountAmount,
    agreement,
  }
}

// Generate HTML for a single page
const generatePageHTML = (pageNumber: number, totalPages: number, data: any, pageType: 'first' | 'payment-plan' | 'terms', paymentPlanRows?: string) => {
  const formatCurrency = (amount: number) => `LKR ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatDate = (date: Date | string) => new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  // Calculate land value breakdown
  let totalPerches = 0;
  let totalSumLandValue = 0;

  const lotsHtml = data.lots.map((lot: any) => {
    const perch = Number.parseFloat(lot.size?.toString() || "0");
    const pricePerPerch = lot.pricePerPerch || (lot.listingPrice / (perch || 1));
    const landValue = lot.listingPrice;
    
    totalPerches += perch;
    totalSumLandValue += landValue;

    return `<tr class="lot-row">
      <td>Lot ${lot.lotNumber || 'N/A'}</td>
      <td>${perch.toFixed(1)}</td>
      <td>LKR ${pricePerPerch.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td>LKR ${landValue.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>`;
  }).join('');

  const averagePricePerPerch = totalPerches > 0 ? totalSumLandValue / totalPerches : 0;
  const discountAmount = data.agreement?.discountAmount || 0;
  const totalAfterDiscount = (totalSumLandValue - discountAmount) || data.agreement?.totalPayment;

  const landValueRowsContent = `
    ${lotsHtml}
    <tr>
      <td>Discount (${data.agreement?.discountPercentage || 0}%)</td>
      <td></td><td></td>
      <td>- LKR ${discountAmount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>
    <tr class="total-row">
      <td>Total Lands Value</td>
      <td>${totalPerches.toFixed(1)}</td>
      <td>LKR ${averagePricePerPerch.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td>LKR ${totalAfterDiscount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>
  `;

  const headerHTML = `
    <div class="page-header">
      <img src="${logo}" alt="Sevenseas Logo" class="logo">
      
      <div class="quotation-header">
        <div class="quotation-number">#${data.quotationNumber}</div>
        <div class="quotation-date">${formatDate(data.issueDate)}</div>
        <div class="quotation-title">QUOTATION</div>
      </div>
      
      <div class="company-header">
        <div class="company-name">SEVENSEAS RESIDENCE (PVT) LTD</div>
        <div class="company-info">
          No. 387, Ground Floor, Athurugiriya Road,<br>
          Hokandara, Malabe<br>
          Tel: +94 117 65 56 66 | Email: info@sevenseasland.lk<br>
          Web: www.sevenseaslands.lk
        </div>
      </div>
    </div>
  `;

  const footerHTML = `
    <div class="footer">
      <div class="footer-content">
        <span>Sevenseas Residence (Pvt) Ltd</span>
        <span>•</span>
        <span>Hotline: +94 117 65 56 66</span>
        <span>•</span>
        <span>info@sevenseasland.lk</span>
      </div>
      <div class="footer-right">
        Page ${pageNumber} of ${totalPages}
      </div>
    </div>
  `;

  let contentHTML = '';

  if (pageType === 'first') {
    contentHTML = `
      <div class="divider"></div>

      <div class="two-column">
        <div class="column">
          <div class="section-header">Customer Details</div>
          <div class="column-content">
            <div class="field-label">Customer Name:</div>
            <div class="field-value">${data.buyer.fullName || data.buyer.name || 'N/A'}</div>
            ${data.buyer.address ? `
            <div class="field-label">Address:</div>
            <div class="field-value">${data.buyer.address}</div>
            ` : ''}
            ${data.buyer.nic ? `
            <div class="field-label">NIC/Passport:</div>
            <div class="field-value">${data.buyer.nic}</div>
            ` : ''}
            ${data.buyer.mobile ? `
            <div class="field-label">Contact Number:</div>
            <div class="field-value">${data.buyer.mobile}</div>
            ` : ''}
            ${data.buyer.email ? `
            <div class="field-label">Email Address:</div>
            <div class="field-value">${data.buyer.email}</div>
            ` : ''}
          </div>
        </div>

        <div class="column">
          <div class="section-header">Project Details</div>
          <div class="column-content">
            <div class="field-label">Project Name:</div>
            <div class="field-value">${typeof data.site === 'string' ? data.site : data.site.name || 'N/A'}</div>
            ${data.site.address ? `
            <div class="field-label">Address:</div>
            <div class="field-value">${data.site.address}</div>
            ` : ''}
            ${data.site.location ? `
            <div class="field-label">Location:</div>
            <div class="field-value">${data.site.location}</div>
            ` : ''}
          </div>
        </div>
      </div>

      ${data.lots && data.lots.length > 0 ? `
      <div class="section">
        <div class="section-header-table">Land Value Breakdown</div>
        <div class="column-box">
          <table>
            <thead>
              <tr>
                <th>Lot Number</th>
                <th>Perches</th>
                <th>Price per Perch</th>
                <th>Land Value</th>
              </tr>
            </thead>
            <tbody>${landValueRowsContent}</tbody>
          </table>
        </div>
      </div>
      ` : ''}

      <div class="payment-summary">
        <div class="section-header">Payment Summary</div>
        <table class="summary-table">
          <tr>
            <td>Total Land Value (Before Discount)</td>
            <td>${formatCurrency(data.agreement?.totalBeforeDiscount || 0)}</td>
          </tr>
          ${data.discountAmount > 0 ? `
          <tr>
            <td>Discount (${data.agreement?.discountPercentage || 0}%)</td>
            <td>- ${formatCurrency(data.discountAmount || 0)}</td>
          </tr>
          ` : ''}
          <tr>
            <td>Grand Total (After Discount)</td>
            <td>${formatCurrency(data.totalPayment || 0)}</td>
          </tr>
          ${data.agreement?.advancedPayment > 0 ? `
          <tr>
            <td>Advanced Payment</td>
            <td>${formatCurrency(data.agreement?.advancedPayment || 0)}</td>
          </tr>
          ` : ''}
          <tr>
            <td>Down Payment</td>
            <td>${formatCurrency(data.downPayment || 0)}</td>
          </tr>
          <tr>
            <td>Balance Payable</td>
            <td>${formatCurrency((data.totalPayment || 0) - (data.downPayment || 0) - (data.agreement?.advancedPayment || 0))}</td>
          </tr>
        </table>
      </div>

      ${paymentPlanRows ? `
      <div class="section">
        <div class="section-header-table">Payment Plan Details</div>
        <div class="column-box">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Installment #</th>
                <th>Amount</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>${paymentPlanRows}</tbody>
          </table>
        </div>
      </div>
      ` : ''}

      ${data.notes ? `
      <div class="divider"></div>
      <div class="notes-box">
        <div class="notes-title">Notes:</div>
        <div>${data.notes}</div>
      </div>
      ` : ''}
    `;
  } else if (pageType === 'payment-plan') {
    contentHTML = `
      <div class="divider"></div>

      <div class="section">
        <div class="section-header-table">Payment Plan Details (Continued)</div>
        <div class="column-box">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Installment #</th>
                <th>Amount</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>${paymentPlanRows}</tbody>
          </table>
        </div>
      </div>
    `;
  } else if (pageType === 'terms') {
    contentHTML = `
      <div class="divider"></div>

      <div class="terms-section">
        <div class="section-header">Terms & Conditions</div>
        <div class="terms-content">
          <ol class="terms-list">
            <li>This quotation is valid for 7 days from the issue date and is subject to change without prior notice.</li>
            <li>Prices are quoted in LKR and exclude legal, documentation, and government registration fees.</li>
            <li>The reservation payment confirms acceptance of this quotation and is non-refundable under any circumstances.</li>
            <li>Property availability is on a first-come, first-served basis until payment confirmation.</li>
            <li>All payments must be made only to the official bank account of Sevenseas Residence (Private) Limited and confirmed via an official receipt.</li>
          </ol>
        </div>
      </div>

      <div class="bank-details">
        <div class="section-header">Bank Account Details</div>
        <div class="bank-content">
          <div class="bank-info">
            <strong>Bank Name:</strong> Sampath Bank<br>
            <strong>Branch:</strong> Thalawathugoda<br>
            <strong>Account Name:</strong> Sevenseas Residence (Private) Limited<br>
            <strong>Account Number:</strong> 017810008369<br><br>
            
            <strong>Bank Name:</strong> DFCC Bank<br>
            <strong>Branch:</strong> Lake House<br>
            <strong>Account Name:</strong> Sevenseas Residence (Private) Limited<br>
            <strong>Account Number:</strong> 101001155726<br><br>
            
            <strong>Bank Name:</strong> BOC<br>
            <strong>Branch:</strong> Kadawatha<br>
            <strong>Account Name:</strong> Sevenseas Residence (Private) Limited<br>
            <strong>Account Number:</strong> 92795768<br><br> 
            <em>Please use the quotation number as the payment reference when making bank transfers.</em>
          </div>
        </div>
      </div>

      <div class="signature-section">
        <div class="signature-box">
          <div class="signature-label">Prepared By</div>
          <div class="signature-line">${data.preparedBy || '_________________'}</div>
        </div>
        <div class="signature-box">
          <div class="signature-label">Customer Signature</div>
          <div class="signature-line">_________________</div>
        </div>
        <div class="signature-box">
          <div class="signature-label">Company Seal</div>
          <div class="signature-line">&nbsp;</div>
        </div>
      </div>
    `;
  }

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  @page { size: A4; margin: 0; }
  * { margin:0; padding:0; box-sizing:border-box; }
  body { 
    font-family: 'Poppins', Arial, sans-serif; 
    background: white; 
    line-height: 1.4; 
    color: #000; 
  }
  
  .page {
    width: 210mm;
    height: 297mm;
    margin: 0 auto;
    background-image: url('${backgroundImage}');
    background-size: 102% 102%; 
    background-position: center;
    background-repeat: no-repeat;
    position: relative;
    padding: 20mm 10mm 60mm 10mm;
  }

  .page-header {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 150px;
    z-index: 5;
  }

  .logo {
    position: absolute;
    top: 10px;
    left: 70px;
    width: 120px;
  }

  .company-header {
    position: absolute;
    top: 100px;
    left: 70px;
    z-index: 10;
  }

  .company-name {
    font-size: 11px;
    font-weight: 700;
    color: #000;
  }

  .company-info {
    font-size: 7px;
    color: #333;
    line-height: 1.4;
  }

  .quotation-header {
    position: absolute;
    top: 105px;
    right: 70px;
    text-align: right;
    z-index: 10;
  }

  .quotation-number {
    font-size: 9px;
    color: #555;
  }

  .quotation-date {
    font-size: 12px;
    font-weight: 600;
    color: #444;
  }

  .quotation-title {
    font-size: 15px;
    font-weight: 800;
    color: #000;
  }

  .content-area {
    position: relative;
    margin-top: 100px;
    padding: 0 30px;
    z-index: 10;
  }

  .divider {
    width: 100%;
    height: 1px;
    background: #c0c0c0;
    margin: 8px 0;
  }

  .two-column {
    display: flex;
    gap: 10px;
    margin-bottom: 10px;
  }

  .column {
    flex: 1;
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    padding: 0;
    position: relative;
    overflow: hidden;
  }

  .section {
    margin-bottom: 10px;
  }

  .section-header {
    background: #d4a843;
    color: white;
    padding-top: 6px;
    padding-bottom: 16px;
    padding-left: 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    display: flex;
    align-items: center;
    line-height: 1.3;
    margin-bottom: 0;
  }

  .section-header-table {
    color: black;
    padding-top: 6px;
    padding-bottom: 16px;
    padding-left: 12px;
    border: 1px solid #d4a843;
    border-radius: 6px 6px 6px 6px;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.3;
    margin-bottom: 6px;
  }

  .column-content {
    padding: 8px 12px;
  }

  .field-label {
    font-size: 8px;
    color: #333;
    margin-bottom: 3px;
    font-weight: 400;
    line-height: 1.4;
  }

  .field-value {
    font-size: 9px;
    color: #000;
    font-weight: 700;
    margin-bottom: 6px;
    line-height: 1.4;
  }

  .column-box {
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    overflow: hidden;
  }

  .payment-summary {
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 10px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    background: white;
  }

  th {
    background: #d4a843;
    color: white;
    padding-top: 6px;
    padding-bottom: 16px;
    padding-left: 10px;
    font-size: 11px;
    font-weight: 600;
    text-align: left;
    border-bottom: 1px solid #c0c0c0;
    border-right: 1px solid #ffffff;
    line-height: 1.2;
  }

  th:last-child {
    border-right: none;
  }

  td {
    padding-top: 3px;
    padding-bottom: 10px;
    padding-left: 10px;
    padding-right: 10px;
    border-bottom: 1px solid #c0c0c0;
    border-right: 1px solid #e0e0e0;
    font-size: 10px;
    color: #333;
    font-weight: 400;
    vertical-align: middle;
    line-height: 1.2;
  }

  tr:last-child td {
    border-bottom: none;
  }

  td:last-child {
    border-right: none;
  }

  .total-row {
    font-weight: 700;
    background: #fff3cd;
  }

  .summary-table td:first-child {
    font-weight: 600;
    color: #000;
    width: 60%;
    border-right: 1px solid #c0c0c0;
  }

  .summary-table td:last-child {
    text-align: right;
    color: #000;
    font-weight: 400;
  }

  .terms-section {
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 10px;
  }

  .terms-content {
    padding: 10px 12px;
  }

  .terms-list {
    list-style: decimal;
    padding-left: 18px;
    margin: 0;
    font-size: 8px;
    color: #333;
    line-height: 1.6;
    counter-reset: item;
  }
  
  .terms-list li {
    position: relative;
    padding-left: 4px;
    margin-bottom: 4px;
    padding-top: 4px;
  }
  
  .terms-list li::marker {
    font-weight: 600;
    font-size: 8px;
    color: #000;
  }

  .notes-box {
    background: #f9fafb;
    border: 1px solid #c0c0c0;
    border-radius: 6px;
    padding: 8px;
    font-size: 8px;
    color: #333;
    line-height: 1.5;
    margin-bottom: 10px;
  }

  .notes-title {
    font-weight: 600;
    color: #000;
    margin-bottom: 4px;
    font-size: 9px;
  }

  .bank-details {
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 20px;
  }

  .bank-content {
    padding: 10px 12px;
  }

  .bank-info {
    font-size: 8px;
    color: #333;
    line-height: 1.6;
  }

  .bank-info strong {
    color: #000;
    font-weight: 600;
  }

  .signature-section {
    display: flex;
    gap: 10px;
    margin-top: 25px;
    margin-bottom: 20px;
  }

  .signature-box {
    flex: 1;
    border: 1.5px dashed #999;
    padding: 20px 10px;
    border-radius: 4px;
    text-align: center;
    font-size: 8px;
    color: #999;
    font-style: italic;
    background: white;
    min-height: 80px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .signature-label {
    font-weight: 600;
    margin-bottom: 10px;
  }

  .signature-line {
    border-top: 1px solid #666;
    margin: 0 10px;
    padding-top: 5px;
    font-size: 7px;
  }

  .footer {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: 50px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 30px;
    z-index: 1000;
    background: transparent;
  }

  .footer-content {
    display: flex;
    gap: 8px;
    color: white;
    font-size: 7.5px;
  }

  .footer-right {
    padding: 8px 10px;
    font-size: 7px;
    color: white;
  }
</style>
</head>
<body>
<div class="page">
  ${headerHTML}
  <div class="content-area">
    ${contentHTML}
  </div>
  ${footerHTML}
</div>
</body>
</html>
  `;
};

export const handleDownloadQuotation = async (agreement: any) => {
  try {
    const data = prepareQuotationData(agreement)
    const formatCurrency = (amount: number) => `LKR ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const formatDate = (date: Date | string) => new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    // Calculate Land Value Breakdown rows
    const lotRows = data.lots.length;
    const discountRow = data.discountAmount > 0 ? 1 : 0;
    const totalRow = 1;
    const landValueRowCount = lotRows + discountRow + totalRow;

    // Generate all payment plan rows with indices
    const allPaymentPlanRowsWithIndex = data.installments.map((inst: any, idx: number) => ({
      html: `
      <tr>
        <td>${inst.type || 'Installment'}</td>
        <td>Installment ${idx + 1}</td>
        <td>${formatCurrency(inst.amount || 0)}</td>
        <td>${inst.date ? formatDate(inst.date) : 'N/A'}</td>
      </tr>`,
      index: idx
    }));

    const installmentCount = data.installments.length;
    
    // Calculate pagination
    const ROWS_PER_PAGE_FIRST = 11; // Max rows on first page (including land value breakdown)
    const ROWS_PER_PAGE_CONTINUATION = 30; // Max payment plan rows per continuation page

    let pages: Array<{type: 'first' | 'payment-plan' | 'terms', paymentPlanRows?: string}> = [];

    // Calculate available space on first page for installments
    const availableRowsForInstallments = ROWS_PER_PAGE_FIRST - landValueRowCount;

    if (installmentCount <= availableRowsForInstallments) {
      // All installments fit on first page
      const allRows = allPaymentPlanRowsWithIndex.map(r => r.html).join('');
      pages.push({ type: 'first', paymentPlanRows: allRows });
    } else {
      // Need pagination for payment plan
      
      // First page with partial payment plan
      const firstPageInstallments = allPaymentPlanRowsWithIndex.slice(0, availableRowsForInstallments);
      const firstPageRows = firstPageInstallments.map(r => r.html).join('');
      pages.push({ type: 'first', paymentPlanRows: firstPageRows });

      // Remaining installments
      let remainingInstallments = allPaymentPlanRowsWithIndex.slice(availableRowsForInstallments);

      // Create continuation pages with up to 30 rows each
      while (remainingInstallments.length > 0) {
        const pageInstallments = remainingInstallments.slice(0, ROWS_PER_PAGE_CONTINUATION);
        const pageRows = pageInstallments.map(r => r.html).join('');
        pages.push({ type: 'payment-plan', paymentPlanRows: pageRows });
        
        remainingInstallments = remainingInstallments.slice(ROWS_PER_PAGE_CONTINUATION);
      }
    }

    // ALWAYS add Terms & Conditions page at the end
    pages.push({ type: 'terms' });

    const totalPages = pages.length;

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    const a4Width = 210
    const a4Height = 297

    for (let i = 0; i < pages.length; i++) {
      if (i > 0) pdf.addPage();

      const page = pages[i];
      const container = document.createElement('div')
      container.style.position = 'absolute'
      container.style.left = '-9999px'
      container.style.width = '210mm'
      container.innerHTML = generatePageHTML(i + 1, totalPages, data, page.type, page.paymentPlanRows)
      document.body.appendChild(container)

      await new Promise(resolve => setTimeout(resolve, 500))

      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      } as any)

      document.body.removeChild(container)

      const imageData = canvas.toDataURL('image/png', 0.95)
      pdf.addImage(imageData, 'PNG', 0, 0, a4Width, a4Height)
    }

    pdf.save(`quotation-${data.quotationNumber}.pdf`)

    toast.success('Quotation downloaded successfully')
  } catch (error) {
    console.error('Quotation download error', error)
    toast.error('Failed to download quotation')
  }
}
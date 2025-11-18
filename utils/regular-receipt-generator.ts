import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Constants
const logo = '/New-Logo.png';
const backgroundImage = '/background.png';
const stampImage = '/stamp.png';

// Receipt types
type ReceiptType = 'FULL PAYMENT RECEIPT' | 'INSTALLMENT PAYMENT RECEIPT' | 'RESERVATION RECEIPT';

export interface PaymentData {
  receiptTitle?: ReceiptType;
  receiptNumber: string;
  issueDate: string | Date;
  siteName: string;
  lotNumbers: string[];
  landExtent?: number;
  planNo?: string;
  buyerName: string;
  buyerAddress?: string;
  buyerNIC?: string;
  paymentMethod?: 'cheque' | 'cash' | 'online_transfer' | 'cash_deposit';
  totalContractValue?: number;
  paymentAmount?: number;
  balancePayable?: number;
  reservationValidTill?: string | Date;
  nextDueDate?: string | Date;
  preparedBy?: string;
  notes?: string;
  totalReceived?: number;
  outstanding?: number;
  eligibilityStatus?: 'Eligible' | 'Pending';
  dueAmount?: number;
  amountPaid?: number;
  arrears?: number;
  reference?: string;
  installmentNumber?: number;
  mobile?: string;
  propertyTotalValue?: number;
  totalDiscountAmount?: number;
  agreementId?: string;
  approvedBy?: string;
  referenceNumber?: string | null;
  surveyorName?: string;
  createdDate?: string | Date;
}

const formatCurrency = (amount?: number | null): string =>
  `${Number(amount || 0).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (d?: Date | string | null): string =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A';

const formatTime = (d?: Date | string | null): string =>
  d ? new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true }) : '';

const validatePaymentData = (data: PaymentData, receiptTitle: ReceiptType): string[] => {
  const errors: string[] = [];
  const requiredFields: (keyof PaymentData)[] = ['buyerName', 'siteName', 'lotNumbers', 'receiptNumber', 'issueDate'];

  if (receiptTitle === 'RESERVATION RECEIPT') {
    requiredFields.push('paymentAmount', 'totalContractValue', 'reservationValidTill', 'buyerAddress', 'buyerNIC', 'paymentMethod');
    if (data.paymentMethod === 'cheque' && !data.reference) {
      errors.push('Reference number is required for cheque payments');
    }
  } else if (receiptTitle === 'FULL PAYMENT RECEIPT') {
    requiredFields.push('totalContractValue', 'totalReceived', 'outstanding', 'eligibilityStatus');
    if (data.outstanding && data.outstanding > 0) {
      errors.push('Outstanding must be 0 for Final Payment Receipt');
    }
  } else if (receiptTitle === 'INSTALLMENT PAYMENT RECEIPT') {
    requiredFields.push('dueAmount', 'amountPaid', 'installmentNumber');
  }

  requiredFields.forEach((field) => {
    if (data[field] === undefined || data[field] === null) {
      errors.push(`${field} is required`);
    }
  });

  if (data.buyerNIC && !/^\d{9}[vVxX]|\d{12}$/.test(data.buyerNIC)) {
    errors.push('Invalid NIC/Passport format');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const issueDate = new Date(data.issueDate);
  issueDate.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (issueDate > tomorrow) {
    errors.push('Issue date cannot be more than one day in the future');
  }

  return errors;
};

const generateReceiptHTML = (paymentData: PaymentData): string => {
  const receiptTitle: ReceiptType = paymentData.receiptTitle || 'FULL PAYMENT RECEIPT';
  
  const receiptLabelMap: Record<ReceiptType, string> = {
    'FULL PAYMENT RECEIPT': 'Final Payment Receipt',
    'INSTALLMENT PAYMENT RECEIPT': 'Installment Payment Receipt',
    'RESERVATION RECEIPT': 'Reservation Payment Receipt',
  };
  const receiptLabel = receiptLabelMap[receiptTitle];

  let paymentRows = '';
  
  if (receiptTitle === 'FULL PAYMENT RECEIPT') {
    paymentRows = `
      <tr>
        <td>Sales Agreement No</td>
        <td>${paymentData.agreementId || 'N/A'}</td>
      </tr>
      <tr>
        <td>Installment No</td>
        <td>${paymentData.installmentNumber || 'N/A'}</td>
      </tr>
      <tr>
        <td>Total Amount</td>
        <td>${formatCurrency(paymentData.totalContractValue)}</td>
      </tr>
      <tr>
        <td>Total Amount Paid( last payment on :${formatDate(paymentData.createdDate)} )</td>
        <td>${formatCurrency(paymentData.totalReceived)}</td>
      </tr>
      <tr>
        <td>Paid Amount</td>
        <td>${formatCurrency(paymentData.amountPaid)}</td>
      </tr>
      <tr>
        <td>Outstanding</td>
        <td>${formatCurrency(paymentData.outstanding)}</td>
      </tr>
      <tr>
  <td colspan="2" style="text-align: center; color: #d4af37; font-style: italic; font-weight: bold;">
    Fully Paid
  </td>
</tr>
    `;
  } else if (receiptTitle === 'RESERVATION RECEIPT') {
    paymentRows = `
      ${paymentData.reference ? `
      <tr>
        <td>Cheque No</td>
        <td>${paymentData.reference}</td>
      </tr>` : ''}
      <tr>
        <td>Total Property Value (LKR)</td>
        <td>${formatCurrency(paymentData.propertyTotalValue)}</td>
      </tr>
      <tr>
        <td>Total Discount (LKR)</td>
        <td>${formatCurrency(paymentData.totalDiscountAmount)}</td>
      </tr>
      <tr>
        <td>Grand Total (LKR)</td>
        <td>${formatCurrency(paymentData.totalContractValue)}</td>
      </tr>
      <tr>
        <td>Advance Received (Non-Refundable)( paid on :${formatDate(paymentData.createdDate)} ):</td>
        <td>${formatCurrency(paymentData.paymentAmount)}</td>
      </tr>
      <tr>
        <td>Balance Payable (LKR):</td>
        <td>${formatCurrency(paymentData.balancePayable)}</td>
      </tr>
    `;
  } else if (receiptTitle === 'INSTALLMENT PAYMENT RECEIPT') {
    const arrears = Number(paymentData.arrears ?? 0);
    paymentRows = `
      <tr>
        <td>Sales Agreement No</td>
        <td>${paymentData.agreementId || 'N/A'}</td>
      </tr>
      <tr>
        <td>Installment No</td>
        <td>${paymentData.installmentNumber || 'N/A'}</td>
      </tr>
      <tr>
        <td>Total Amount</td>
        <td>${formatCurrency(paymentData.totalContractValue)}</td>
      </tr>
      <tr>
        <td>Total Amount Paid ( paid up to : ${formatDate(paymentData.issueDate)})</td>
        <td>${formatCurrency(paymentData.totalReceived)}</td>
      </tr>
      <tr>
        <td>Paid Amount ( paid on :${formatDate(paymentData.createdDate)})</td>
        <td style="background-color: #fff9c4;">${formatCurrency(paymentData.amountPaid)}</td>
      </tr>
      <tr>
        <td>Balanced Amount</td>
        <td>${formatCurrency(paymentData.balancePayable)}</td>
      </tr>
      <tr>
        <td>${arrears > 0 ? 'Due Amount' : arrears < 0 ? 'Over payment' : 'No Due/Overpaid Amount'}</td>
        <td style="background-color: ${arrears < 0 ? '#d0f0c0' : arrears > 0 ? '#ffcccc' : 'transparent'};">
          ${formatCurrency(arrears)}
        </td>
      </tr>
    `;
  }

  const paymentMethodSection = receiptTitle === 'RESERVATION RECEIPT' && paymentData.paymentMethod ? `
    <div class="reservation-signature-section">
      <div class="reservation-left">
      <div class="payment-method-box">
      Payment Method: <strong>${paymentData.paymentMethod.replace('_', ' ').toUpperCase()}</strong>
      &nbsp;|&nbsp;
      Reference: <strong>${paymentData.reference || 'N/A'}</strong>
    </div>    
        <div class="prepared-by">Prepared By: ${paymentData.preparedBy}</div>
        <div class="approved-by">Approved By: ${paymentData.approvedBy}</div>
      </div>
      <div class="reservation-right">
        <div class="seal-box">
          <span> </span>
        </div>
      </div>
    </div>
  ` : receiptTitle === 'FULL PAYMENT RECEIPT' ? `
    <div class="signature-section">
      <div class="signature-left">
        <div class="seal-box">
          <span> </span>
        </div>
      </div>
      <div class="signature-right">
        <div class="signature-lines">
        <div class="prepared-by">Prepared By: ${paymentData.preparedBy}</div>
        <div class="approved-by">Approved By: ${paymentData.approvedBy}</div>
        </div>
      </div>
    </div>
  ` : receiptTitle === 'INSTALLMENT PAYMENT RECEIPT' ? `
     <div class="reservation-signature-section">
      <div class="reservation-left">
        <div class="payment-method-box">
          Payment Method ${paymentData.paymentMethod ? `: <strong>${paymentData.paymentMethod.replace('_', ' ').toUpperCase()}</strong>` : ''}
          &nbsp;|&nbsp;
      Reference: <strong>${paymentData.reference || 'N/A'}</strong>
        </div>
        <div class="prepared-by">Prepared By: ${paymentData.preparedBy}</div>
        <div class="approved-by">Approved By: ${paymentData.approvedBy}</div>
      </div>
      <div class="reservation-right">
        <div class="seal-box-installment">
          <img src="${stampImage}" alt="Company Stamp" class="stamp">
        </div>
      </div>
    </div>
  ` : '';

  const datesSection = receiptTitle === 'RESERVATION RECEIPT' ? `
    <div class="dates-section">
      ${paymentData.reservationValidTill ? `<div>Reservation Valid Till: <strong>${formatDate(paymentData.reservationValidTill)}</strong></div>` : ''}
      ${paymentData.nextDueDate ? `<div>Next Due Date: <strong>${formatDate(paymentData.nextDueDate)}</strong></div>` : ''}
    </div>
  ` : receiptTitle === 'INSTALLMENT PAYMENT RECEIPT' ? `
    <div class="dates-section-install">
      ${paymentData.nextDueDate ? `<div>Next Due Date: <strong>${formatDate(paymentData.nextDueDate)}</strong></div>` : ''}
      </div>
      ` : '';

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Receipt</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Poppins', 'Arial', sans-serif;
          background: white;
          padding: 0;
          margin: 0;
        }

        .page {
          width: 148mm;
          height: 210mm;
          margin: 0 auto;
          background-image: url('${backgroundImage}');
          background-size: 102% 102%; 
          background-position: center;
          position: relative;
          overflow: hidden;
        }

        .header {
          width: 100%;
          height: 80px;
          position: relative;
        }

        .logo {
          position: absolute;
          top: 20px;
          left: 30px;
          width: 120px;
        }

        .stamp {
          position: absolute;
          padding-top: 20px;
          padding-left: 50px;
          width: 150px;
        }

        .header-divider {
          position: absolute;
          top: 175px;
          left: 30px;
          right: 30px;
          height: 2px;
          background: linear-gradient(90deg, transparent 0%, #d4a843 20%, #f4d56d 50%, #d4a843 80%, transparent 100%);
          z-index: 10;
        }

        .company-header {
          position: absolute;
          top: 110px;
          left: 30px;
          z-index: 10;
        }

        .company-name {
          font-size: 11px;
          font-weight: 700;
          color: #000;
          line-height: 1.2;
        }

        .company-address {
          font-size: 7px;
          color: #333;
          line-height: 1.5;
        }

        .receipt-header {
          position: absolute;
          top: 110px;
          right: 30px;
          text-align: right;
          z-index: 10;
        }

        .receipt-number {
          font-size: 9px;
          color: #555;
          line-height: 1.3;
        }

        .receipt-date {
          font-size: 12px;
          font-weight: 600;
          color: #444;
          line-height: 1.3;
        }

        .receipt-title {
          font-size: 15px;
          font-weight: 800;
          color: #000;
          line-height: 1.3;
        }

        .content-area {
          position: relative;
          margin-top: 105px;
          padding: 0 30px;
          z-index: 10;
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

        .section-header {
          background: linear-gradient(135deg, #d4a843 0%, #f4d56d 100%);
          color: white;
          padding: 0 12px;
          border-radius: 6px 6px 0 0;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 5px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          padding-top: 5px;
          padding-bottom: 16px;
          height: 14px;
        }       
        
        .column-content {
          padding: 10px 12px;
        }

        .field-label {
          font-size: 8px;
          color: #333;
          margin-bottom: 4px;
          font-weight: 400;
          line-height: 1.2;
        }

        .field-value {
          font-size: 9px;
          color: #000;
          font-weight: 700;
          margin-bottom: 8px;
          line-height: 1.3;
        }

        .payment-section {
          background: linear-gradient(135deg, #d4a843 0%, #f4d56d 100%);
          color: white;
          padding: 0 12px;
          border-radius: 6px 6px 0 0;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 0;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          padding-top: 5px;
          padding-bottom: 16px;
          height: 14px;
        }

        .payment-table-wrapper {
          border: 1px solid #c0c0c0;
          border-radius: 8px;
          overflow: hidden;
          margin-bottom: 5px;
          background: white;
        }

        .payment-table {
          width: 100%;
          border-collapse: collapse;
          background: white;
          margin: 0;
        }

        .payment-table td {
          padding: 0 10px;
          border-bottom: 1px solid #c0c0c0;
          font-size: 9px;
          background: white;
          vertical-align: middle;
          padding-top: 0px;
          padding-bottom: 10px;
          height: 14px;
        }

        .payment-table tr:last-child td {
          border-bottom: none;
        }

        .payment-table td:first-child {
          color: #000;
          font-weight: 600;
          width: 60%;
          border-right: 1px solid #c0c0c0;
        }

        .payment-table td:last-child {
          text-align: right;
          color: #000;
          font-weight: 400;
          border-right: none;
        }

        .payment-method {
          background: #e8e8e8;
          padding-top: 5px;
          padding-bottom: 8px;
          text-align: center;
          margin: 10px 0;
          border-radius: 0;
          font-size: 10px;
          font-weight: 400;
          line-height: 1.3;
        }

        .payment-method strong {
          color: #000;
          font-weight: 700;
        }

        .installment-signature {
          margin: 10px 0;
        }

        .installment-payment-method {
          background: #f5f5f5;
          padding top: 5px;
          padding-bottom: 8px;
          border: 1px solid #d0d0d0;
          border-radius: 4px;
          font-size: 9px;
          text-align: center;
          margin-bottom: 10px;
          margin-top: 4px;
          line-height: 1.3;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .installment-payment-method strong {
          font-weight: 700;
        }

        .installment-sig-lines {
          display: flex;
          justify-content: space-between;
          gap: 20px;
        }

        .installment-sig-lines .prepared-by,
        .installment-sig-lines .approved-by {
          flex: 1;
          text-align: center;
          line-height: 1.3;
        }

        .signature-section {
          display: flex;
          gap: 10px;
          margin: 10px 0;
        }

        .signature-left,
        .signature-right {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          margin-top: 0;
          padding-top: 0;
        }        

        .reservation-signature-section {
          display: flex;
          gap: 5px;
          margin: 5px 0;
        }

        .reservation-left,
        .reservation-right {
          flex: 1;
        }

        .reservation-left {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .reservation-left .prepared-by,
        .reservation-left .approved-by {
          font-size: 7px;
          color: #333;
          padding: 0;
          margin: 0;
          line-height: 1.1;
        }

        .signature-lines {
          display: flex;
          flex-direction: column;
          justify-content: space-around;
          height: 100%;
        }

        .payment-method-box {
          background: linear-gradient(135deg, #d4a843 0%, #f4d56d 100%);
          color: white;
          padding top: 5px;
          padding-bottom: 8px;
          border-radius: 3px;
          font-size: 8px;
          text-align: center;
          line-height: 1.3;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .payment-method-box strong {
          font-weight: 700;
        }

        .seal-box {
          border: 1.5px dashed #999;
          padding: 20px 10px;
          border-radius: 4px;
          text-align: center;
          font-size: 8px;
          color: #999;
          font-style: italic;
          flex-grow: 1;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1.3;
        }

        .seal-box-installment {
          padding: 20px 10px;
          border-radius: 4px;
          text-align: center;
          font-size: 8px;
          color: #999;
          font-style: italic;
          flex-grow: 1;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1.3;
        }

        .prepared-by,
        .approved-by {
          font-size: 8px;
          color: #333;
          padding: 0 3px;
          margin-top: 5px;
          line-height: 1.1;
        }

        .dates-section {
          text-align: center;
          margin: 4px 0;
          font-size: 9px;
          line-height: 1.8;
          font-weight: 400;
        }

        .dates-section-install {
          text-align: center;
          margin-top: 4px;
          margin-bottom: 8px;
          font-size: 9px;
          line-height: 1.3;
          font-weight: 400;
        }

        .dates-section strong {
          color: #000;
          font-weight: 700;
        }

        .notes-bank-container {
          position: absolute;
          bottom: 38px;
          left: 10px;
          right: 20px;
          display: flex;
          gap: 8px;
        }
        
        .notes {
          flex: 1;
          font-size: 5px;
          line-height: 1.1;
          color: #333;
          text-align: left;
          padding: 0 0px;
          font-weight: 400;
        }
        
        .notes-title {
          font-size: 7px;
          font-weight: 700;
          color: #000;
          padding: 0 10px;
          margin-bottom: 3px;
          text-align: left;
          line-height: 1.3;
        }
        
        .notes-list {
          margin: 0;
          padding-left: 12px;
          padding-top: 1px;
          padding-bottom: 8px;
          list-style-type: disc;
        }
        
        .bank-accounts-row {
          display: flex;
          gap: 5px;
          align-items: stretch;
        }
        
        .bank-account-column {
          flex: 1;
          min-width: 0;
        }
        
        .bank-divider-vertical {
          width: 0.5px;
          background: #b0b0b0;
          align-self: stretch;
        }
        
        .bank-details {
          flex: 0 0 auto;
          width: auto;
          max-width: 100%;
          background: #f8f8f8;
          border: 1px solid #c0c0c0;
          border-radius: 3px;
          padding-top: 6px;
          padding-bottom: 10px;
          padding-left: 5px;
          padding-right: 5px;
        }
        
        .bank-details-title {
          font-size: 6.5px;
          font-weight: 700;
          color: #000;
          margin-bottom: 4px;
          text-align: center;
          line-height: 1.3;
          text-transform: uppercase;
        }
        
        .bank-details-content {
          font-size: 5.5px;
          color: #333;
          line-height: 1.4;
        }
        
        .bank-row {
          display: flex;
          margin-bottom: 1.5px;
        }
        
        .bank-label {
          font-weight: 600;
          min-width: 35px;
          font-size: 5px;
        }
        
        .bank-value {
          font-weight: 400;
          font-size: 5px;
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
          z-index: 10;
        }

        .footer-content {
          display: flex;
          gap: 8px;
          color: white;
          font-size: 7.5px;
          align-items: center;
          line-height: 1.3;
        }

        .footer-right {
          padding: 8px 10px;
          font-size: 7px;
          color: white;
          line-height: 1.3;
        }

        @media print {
          body {
            background: white;
          }
          .page {
            margin: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="page">
        <div class="header">
          <img src="${logo}" alt="Sevenseas Logo" class="logo">
          
          <div class="receipt-header">
            <div class="receipt-number">#${paymentData.receiptNumber}</div>
            <div class="receipt-date">${formatDate(paymentData.issueDate)}</div>
            <div class="receipt-title">${receiptLabel}</div>
          </div>
        </div>

        <div class="header-divider"></div>

        <div class="company-header">
          <div class="company-name">SEVENSEAS RESIDENCE (PVT) LTD</div>
          <div class="company-address">
            No. 387, Ground Floor, Athurugiriya Road,<br>
            Hokandara, Malabe<br>
            Tel: +94 117 65 56 66 | Email: info@sevenseasland.lk<br>
            Web: www.sevenseaslands.lk
          </div>
        </div>

        <div class="content-area">
          <div class="two-column">
            <div class="column">
              <div class="section-header">Project Details</div>
              <div class="column-content">
                <div class="field-label">Project Name:</div>
                <div class="field-value">${paymentData.siteName}</div>
                <div class="field-label">Lot No:</div>
                <div class="field-value">${paymentData.lotNumbers.join(', ')}</div>
                ${paymentData.landExtent ? `
                <div class="field-label">Land Extent (Perches):</div>
                <div class="field-value">${paymentData.landExtent.toFixed(2)}</div>
                ` : ''}
                ${paymentData.planNo ? `
                <div class="field-label">Plan No:</div>
                <div class="field-value">${paymentData.planNo}</div>
                ` : ''}
                <div class="field-label">Surveyor Name:</div>
                <div class="field-value">${paymentData.surveyorName}</div>
              </div>
            </div>

            <div class="column">
              <div class="section-header">Customer Details</div>
              <div class="column-content">
                <div class="field-label">Customer Name:</div>
                <div class="field-value">${paymentData.buyerName}</div>
                <div class="field-label">Address:</div>
                <div class="field-value">${paymentData.buyerAddress}</div>
                <div class="field-label">NIC/Passport:</div>
                <div class="field-value">${paymentData.buyerNIC}</div>
                <div class="field-label">Contact No:</div>
                <div class="field-value">${paymentData.mobile}</div>
              </div>
            </div>
          </div>

          <div class="payment-table-wrapper">
            <div class="payment-section">Payment Details</div>
            <table class="payment-table">
              ${paymentRows}
            </table>
          </div>
          ${receiptTitle === 'INSTALLMENT PAYMENT RECEIPT' ? datesSection : ''}
          ${paymentMethodSection}
          ${receiptTitle === 'RESERVATION RECEIPT' ? datesSection : ''}          
        </div>

        
<div class="notes-bank-container">
  <div class="notes">
    <div class="notes-title">Terms & Conditions</div>
    <ul class="notes-list">
    ${receiptTitle === 'RESERVATION RECEIPT' ? `
  <li>This receipt acknowledges the reservation payment made for the property described above.</li>
  <li>The reservation is valid for 14 days from the payment date or until the agreed validity period stated on this receipt.</li>
  <li>The reservation payment is non-refundable and non-transferable under any circumstance.</li>
  <li>Failure to complete the Down Payment or Full Payment within the given period will result in automatic cancellation of the reservation.</li>
  <li>All payments must be made only to the official bank account of Sevenseas Residence (Pvt) Ltd.</li>
` : receiptTitle === 'INSTALLMENT PAYMENT RECEIPT' ? `
  <li>This receipt confirms the installment payment made towards the property purchase as per the agreed payment plan.</li>
  <li>Payments made through cheques will be valid only after clearance by the bank.</li>
  <li>The installment payment is non-refundable once credited to the property account.</li>
  <li>The customer must keep this receipt as official proof of payment until the final deed transfer is completed.</li>
  <li>Any bank transfer charges or service fees must be borne by the customer.</li>
` : receiptTitle === 'FULL PAYMENT RECEIPT' ? `
  <li>This receipt acknowledges the final payment settlement for the property described above.</li>
  <li>Upon confirmation of the final payment, the company will proceed with deed transfer and ownership documentation in accordance with the Sales Agreement.</li>
  <li>The title deed and related documents will be released only after full payment verification and internal approval.</li>
  <li>The company shall not be liable for any delays in deed registration or notary processes due to client-side documentation delays.</li>
  <li>Once the final payment is made, no refunds or cancellations will be accepted.</li>
  <li>All future rates, taxes, and maintenance costs associated with the property will be the responsibility of the purchaser.</li>
  <li>This receipt serves as the final proof of full settlement between the buyer and Sevenseas Residence (Pvt) Ltd.</li>
  <li>All disputes, if any, will be subject to Sri Lankan law and the jurisdiction of the courts in Colombo.</li>
` : ``}
    </ul>
  </div>
  ${receiptTitle !== 'FULL PAYMENT RECEIPT' ? `
  <div class="bank-details">
    <div class="bank-details-title">Bank Account Details</div>
    
    <div class="bank-accounts-row">
      <!-- Sampath Bank -->
      <div class="bank-account-column">
        <div class="bank-details-content">
          <div class="bank-row">
            <span class="bank-label">Bank:</span>
            <span class="bank-value">Sampath Bank</span>
          </div>
          <div class="bank-row">
            <span class="bank-label">Acc No:</span>
            <span class="bank-value">017810008369</span>
          </div>
          <div class="bank-row">
            <span class="bank-label">Branch:</span>
            <span class="bank-value">Thalawathugoda</span>
          </div>
          <div class="bank-row">
            <span class="bank-label">Acc Name:</span>
            <span class="bank-value">Sevenseas Residence (Pvt) Ltd</span>
          </div>
        </div>
      </div>

      <div class="bank-divider-vertical"></div>

      <!-- DFCC Bank -->
      <div class="bank-account-column">
        <div class="bank-details-content">
          <div class="bank-row">
            <span class="bank-label">Bank:</span>
            <span class="bank-value">DFCC Bank</span>
          </div>
          <div class="bank-row">
            <span class="bank-label">Acc No:</span>
            <span class="bank-value">101001155726</span>
          </div>
          <div class="bank-row">
            <span class="bank-label">Branch:</span>
            <span class="bank-value">Lake House</span>
          </div>
          <div class="bank-row">
            <span class="bank-label">Acc Name:</span>
            <span class="bank-value">Sevenseas Residence (Pvt) Ltd</span>
          </div>
        </div>
      </div>

      <div class="bank-divider-vertical"></div>

      <!-- BOC -->
      <div class="bank-account-column">
        <div class="bank-details-content">
          <div class="bank-row">
            <span class="bank-label">Bank:</span>
            <span class="bank-value">BOC</span>
          </div>
          <div class="bank-row">
            <span class="bank-label">Acc No:</span>
            <span class="bank-value">92795768</span>
          </div>
          <div class="bank-row">
            <span class="bank-label">Branch:</span>
            <span class="bank-value">Kadawatha</span>
          </div>
          <div class="bank-row">
            <span class="bank-label">Acc Name:</span>
            <span class="bank-value">Sevenseas Residence (Pvt) Ltd</span>
          </div>
        </div>
      </div>
    </div>
  </div> 
  ` : ''}       
</div>

        <div class="footer">
          <div class="footer-content">
            <span>Sevenseas Residence (Pvt) Ltd</span>
            <span>•</span>
            <span>Hotline: +94 117 65 56 66</span>
            <span>•</span>
            <span>info@sevenseas.lk</span>
          </div>
          <div class="footer-right">
            Page 1 of 1
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

export const generateUnifiedReceiptCanvas = async (paymentData: PaymentData): Promise<HTMLCanvasElement> => {
  const receiptTitle: ReceiptType = paymentData.receiptTitle || 'FULL PAYMENT RECEIPT';
  const errors = validatePaymentData(paymentData, receiptTitle);
  if (errors.length > 0) {
    throw new Error(`Validation failed: ${errors.join(', ')}`);
  }

  const container = document.createElement('div');
  container.innerHTML = generateReceiptHTML(paymentData);
  container.style.position = 'absolute';
  container.style.top = '0';
  container.style.left = '0';
  container.style.width = '148mm';
  container.style.height = '210mm';
  container.style.opacity = '0';
  container.style.pointerEvents = 'none';
  document.body.appendChild(container);

  try {
    const receiptElement = container.querySelector('.page') as HTMLElement;
    const canvas = await html2canvas(receiptElement, {
      useCORS: true,
      logging: true,
      allowTaint: true,
      scale: 2,
    } as any);    
    return canvas;
  } finally {
    document.body.removeChild(container);
  }
};

const saveCanvasAsA5Pdf = (canvas: HTMLCanvasElement, filename = 'receipt', format: 'a5' | 'a4' = 'a5'): void => {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format });

  const paperSizes: Record<string, { width: number; height: number }> = {
    a5: { width: 148, height: 210 },
    a4: { width: 210, height: 297 },
  };
  const { width: pageWidthMm, height: pageHeightMm } = paperSizes[format];

  const imageData = canvas.toDataURL('image/png', 1.0);

  const marginMm = 0;
  const maxWidth = pageWidthMm - 2 * marginMm;
  const maxHeight = pageHeightMm - 2 * marginMm;

  const imgWidth = maxWidth;
  const imgHeight = (canvas.height / canvas.width) * imgWidth;

  const scale = imgHeight > maxHeight ? maxHeight / imgHeight : 1;
  const finalWidth = imgWidth * scale;
  const finalHeight = imgHeight * scale;

  const xOffset = (pageWidthMm - finalWidth) / 2;
  const yOffset = (pageHeightMm - finalHeight) / 2;

  pdf.addImage(imageData, 'PNG', xOffset, yOffset, finalWidth, finalHeight);
  pdf.save(`${filename}.pdf`);
};

export const downloadRegularReceiptCanvas = async (paymentData: PaymentData, filenamePrefix = 'receipt'): Promise<void> => {
  if (!paymentData.receiptTitle) paymentData.receiptTitle = 'FULL PAYMENT RECEIPT';
  const canvas = await generateUnifiedReceiptCanvas(paymentData);
  saveCanvasAsA5Pdf(canvas, filenamePrefix, 'a5');
};

export const downloadInstallmentReceiptCanvas = async (paymentData: PaymentData, filenamePrefix = 'receipt'): Promise<void> => {
  if (!paymentData.receiptTitle) paymentData.receiptTitle = 'INSTALLMENT PAYMENT RECEIPT';
  const canvas = await generateUnifiedReceiptCanvas(paymentData);
  saveCanvasAsA5Pdf(canvas, filenamePrefix, 'a5');
};

export const downloadReceiptAsImageCanvas = async (paymentData: PaymentData, filenamePrefix = 'receipt'): Promise<void> => {
  if (!paymentData.receiptTitle) paymentData.receiptTitle = 'RESERVATION RECEIPT';
  const canvas = await generateUnifiedReceiptCanvas(paymentData);
  saveCanvasAsA5Pdf(canvas, filenamePrefix, 'a5');
};
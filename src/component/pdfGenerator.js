import RNPrint from 'react-native-print';

/* -------- helpers -------- */

const money = v =>
  `₹${Number(v || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
  })}`;

const dateOnly = d => d?.split(' ')[0];

/* -------- html -------- */

const htmlTemplate = data => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      font-family: Arial, sans-serif;
      font-size: 14px;
      color: #222;
      padding: 24px;
    }
    h1 {
      text-align: center;
      margin-bottom: 6px;
    }
    .sub {
      text-align: center;
      color: #666;
      margin-bottom: 24px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      margin: 6px 0;
    }
    .box {
      border: 1px solid #ddd;
      padding: 12px;
      margin-bottom: 20px;
    }
    .title {
      font-weight: bold;
      margin-bottom: 10px;
    }
    .total {
      font-weight: bold;
      border-top: 1px solid #000;
      padding-top: 8px;
      margin-top: 8px;
    }
  </style>
</head>
<body>

  <h1>Tranzol Solutions</h1>
  <div class="sub">
    Salary Slip – ${data.MonthName} ${new Date().getFullYear()}
  </div>

  <div class="box">
    <div class="row"><span>Employee</span><span>${data.EmployeeName}</span></div>
    <div class="row"><span>Code</span><span>${data.EmployeeCode}</span></div>
    <div class="row"><span>Department</span><span>${data.Department || '—'}</span></div>
    <div class="row"><span>Period</span><span>${dateOnly(data.DateFrom)} – ${dateOnly(data.DateTo)}</span></div>
  </div>

  <div class="box">
    <div class="title">Earnings</div>
    <div class="row"><span>Basic</span><span>${money(data.BasicAmount)}</span></div>
    <div class="row total"><span>Total Earnings</span><span>${money(data.GrossAmount)}</span></div>
  </div>

  <div class="box">
    <div class="title">Deductions</div>
    <div class="row"><span>Total</span><span>${money(data.Deduction)}</span></div>
  </div>

  <div class="box">
    <div class="row total">
      <span>Net Pay</span>
      <span>${money(data.NetAmount)}</span>
    </div>
  </div>

  <div style="margin-top:40px; text-align:center; color:#666; font-size:12px;">
    This is a system-generated document.
  </div>

</body>
</html>
`;

/* -------- main -------- */

export const generateSalaryPdf = async data => {
  try {
    await RNPrint.print({
      html: htmlTemplate(data),
    });

    return { success: true };
  } catch (e) {
    console.log('PDF error', e);
    return { success: false };
  }
};

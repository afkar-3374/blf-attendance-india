import type { AttendanceRecord } from '../types/attendance';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToCSV(records: AttendanceRecord[], filename = 'attendance_report.csv') {
  if (!records || records.length === 0) return;

  const headers = [
    'Attendance ID',
    'User ID',
    'Name',
    'Department',
    'Date',
    'Check-In Time',
    'Check-Out Time',
    'Total Hours',
    'Status',
    'Work Category',
    'Project Name',
    'Work Description',
    'Work Completed',
    'Tasks Performed',
    'Remarks',
    'Check-In Address',
    'Check-Out Address',
    'Check-In GPS',
    'Check-Out GPS',
    'Device Info'
  ];

  const rows = records.map((r) => [
    `"${r.attendanceId || ''}"`,
    `"${r.userId || ''}"`,
    `"${r.name || ''}"`,
    `"${r.department || ''}"`,
    `"${r.date || ''}"`,
    `"${r.checkInTime || ''}"`,
    `"${r.checkOutTime || ''}"`,
    r.totalWorkingHours ? r.totalWorkingHours.toFixed(2) : '0.00',
    `"${r.status || ''}"`,
    `"${r.workCategory || ''}"`,
    `"${r.projectName || ''}"`,
    `"${(r.workDescription || '').replace(/"/g, '""')}"`,
    `"${(r.workCompleted || '').replace(/"/g, '""')}"`,
    `"${(r.tasksPerformed || '').replace(/"/g, '""')}"`,
    `"${(r.remarks || '').replace(/"/g, '""')}"`,
    `"${(r.checkInAddress || '').replace(/"/g, '""')}"`,
    `"${(r.checkOutAddress || '').replace(/"/g, '""')}"`,
    `"${r.checkInGps ? `${r.checkInGps.latitude},${r.checkInGps.longitude}` : ''}"`,
    `"${r.checkOutGps ? `${r.checkOutGps.latitude},${r.checkOutGps.longitude}` : ''}"`,
    `"${(r.deviceInfo || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcel(records: AttendanceRecord[], filename = 'attendance_report.xlsx') {
  if (!records || records.length === 0) return;

  const data = records.map((r) => ({
    'Attendance ID': r.attendanceId,
    'User ID': r.userId,
    'Full Name': r.name,
    'Department': r.department,
    'Date': r.date,
    'Check-In Time': r.checkInTime,
    'Check-Out Time': r.checkOutTime || '-',
    'Total Working Hours': r.totalWorkingHours ? Number(r.totalWorkingHours.toFixed(2)) : 0,
    'Status': r.status,
    'Category': r.workCategory,
    'Project': r.projectName || '-',
    'Work Description': r.workDescription,
    'Work Completed': r.workCompleted || '-',
    'Tasks Performed': r.tasksPerformed || '-',
    'Remarks': r.remarks || '-',
    'Check-In Address': r.checkInAddress,
    'Check-Out Address': r.checkOutAddress || '-',
    'Device Info': r.deviceInfo
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance Records');
  XLSX.writeFile(workbook, filename);
}

export function exportToPDF(records: AttendanceRecord[], filename = 'attendance_report.pdf', title = 'Attendance Summary Report') {
  if (!records || records.length === 0) return;

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  // Header Title
  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59); // Slate-800
  doc.text('Better Life Foundation India', 14, 15);

  doc.setFontSize(12);
  doc.setTextColor(71, 85, 105);
  doc.text(title, 14, 22);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated on: ${new Date().toLocaleString('en-IN')} | Total Records: ${records.length}`, 14, 28);

  const tableColumn = [
    'Att ID',
    'User ID',
    'Name',
    'Department',
    'Date',
    'Check-In',
    'Check-Out',
    'Hours',
    'Status',
    'Category',
    'Check-In Address'
  ];

  const tableRows = records.map((r) => [
    r.attendanceId || '',
    r.userId || '',
    r.name || '',
    r.department || '',
    r.date || '',
    r.checkInTime || '',
    r.checkOutTime || '-',
    r.totalWorkingHours ? `${r.totalWorkingHours.toFixed(1)} hrs` : '-',
    r.status || '',
    r.workCategory || '',
    (r.checkInAddress || '').slice(0, 35) + ((r.checkInAddress || '').length > 35 ? '...' : '')
  ]);

  autoTable(doc, {
    startY: 32,
    head: [tableColumn],
    body: tableRows,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [14, 116, 144], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] }
  });

  doc.save(filename);
}

export function printAttendanceRecords(records: AttendanceRecord[]) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Better Life Foundation India - Attendance Print</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; color: #1e293b; }
          h1 { color: #0e7490; margin-bottom: 2px; }
          h3 { color: #64748b; margin-top: 0; font-weight: normal; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
          th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
          th { background-color: #0e7490; color: white; }
          tr:nth-child(even) { background-color: #f8fafc; }
          .badge { padding: 3px 8px; border-radius: 12px; font-weight: bold; font-size: 10px; }
          .badge-in { background-color: #dcfce7; color: #15803d; }
          .badge-out { background-color: #e0f2fe; color: #0369a1; }
        </style>
      </head>
      <body>
        <h1>Better Life Foundation India</h1>
        <h3>Attendance Summary Report - Generated on ${new Date().toLocaleString('en-IN')}</h3>
        <table>
          <thead>
            <tr>
              <th>User ID</th>
              <th>Name</th>
              <th>Department</th>
              <th>Date</th>
              <th>Check-In</th>
              <th>Check-Out</th>
              <th>Hours</th>
              <th>Status</th>
              <th>Category</th>
              <th>Check-In Address</th>
            </tr>
          </thead>
          <tbody>
            ${records.map(r => `
              <tr>
                <td><strong>${r.userId}</strong></td>
                <td>${r.name}</td>
                <td>${r.department}</td>
                <td>${r.date}</td>
                <td>${r.checkInTime}</td>
                <td>${r.checkOutTime || '-'}</td>
                <td>${r.totalWorkingHours ? `${r.totalWorkingHours.toFixed(2)} hrs` : '-'}</td>
                <td><span class="badge ${r.status === 'Checked In' ? 'badge-in' : 'badge-out'}">${r.status}</span></td>
                <td>${r.workCategory}</td>
                <td>${r.checkInAddress}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <script>
          window.onload = function() { window.print(); window.close(); }
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}

export interface CSVColumn {
  key: string
  header: string
  formatter?: (value: any) => string
}

export function exportToCSV<T extends Record<string, any>>(
  data: T[],
  columns: CSVColumn[],
  filename: string = 'export.csv'
): void {
  if (data.length === 0) {
    console.warn('No data to export')
    return
  }

  // Create CSV headers
  const headers = columns.map(col => col.header).join(',')
  
  // Create CSV rows
  const rows = data.map(row => {
    return columns.map(col => {
      let value = row[col.key]
      
      // Apply formatter if provided
      if (col.formatter) {
        value = col.formatter(value)
      }
      
      // Handle null/undefined values
      if (value === null || value === undefined) {
        value = ''
      }
      
      // Convert to string and escape commas/quotes
      const stringValue = String(value)
      
      // If the value contains comma, newline, or quote, wrap in quotes and escape internal quotes
      if (stringValue.includes(',') || stringValue.includes('\n') || stringValue.includes('"')) {
        return `"${stringValue.replace(/"/g, '""')}"`
      }
      
      return stringValue
    }).join(',')
  })
  
  // Combine headers and rows
  const csvContent = [headers, ...rows].join('\n')
  
  // Create and trigger download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
}

// Helper function to format currency
export const formatCurrency = (amount: number): string => {
  return `LKR ${amount.toLocaleString()}`
}

// Helper function to format date
export const formatDate = (date: string | Date): string => {
  return new Date(date).toLocaleDateString()
}
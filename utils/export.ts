
/**
 * VoxAssist Data Export Engine
 * Converts JSON datasets into downloadable artifacts.
 */

export const exportToCSV = (data: any[], filename: string) => {
  if (!data || !data.length) return;
  
  // Flatten objects for CSV representation
  const flattened = data.map(item => {
    const flat: any = {};
    Object.keys(item).forEach(key => {
      const val = item[key];
      if (typeof val === 'object' && val !== null) {
        flat[key] = Array.isArray(val) ? val.join('; ') : JSON.stringify(val);
      } else {
        flat[key] = val;
      }
    });
    return flat;
  });

  const headers = Object.keys(flattened[0]);
  const csvRows = [
    headers.join(','),
    ...flattened.map(row => 
      headers.map(fieldName => {
        const value = row[fieldName] ?? '';
        // Escape quotes and wrap in quotes for standard CSV parsing
        const escaped = String(value).replace(/"/g, '""');
        return `"${escaped}"`;
      }).join(',')
    )
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToJSON = (data: any[], filename: string) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.json`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

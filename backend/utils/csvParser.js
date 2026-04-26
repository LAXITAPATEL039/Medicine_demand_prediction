const csv = require('csv-parser');
const fs = require('fs');

const REQUIRED_COLUMNS = ['medicine_name', 'company', 'quantity', 'unit_price', 'date', 'is_our_manufacturer'];

const parseCSV = (filePath) =>
  new Promise((resolve, reject) => {
    const results = [];
    const errors = [];
    let headersChecked = false;

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('headers', (headers) => {
        headersChecked = true;
        const missing = REQUIRED_COLUMNS.filter((c) => !headers.includes(c));
        if (missing.length > 0)
          reject(new Error(`Missing columns: ${missing.join(', ')}. Required: ${REQUIRED_COLUMNS.join(', ')}`));
      })
      .on('data', (row) => {
        const quantity = parseInt(row.quantity);
        const unitPrice = parseFloat(row.unit_price);
        if (!row.medicine_name || !row.company) { errors.push(`Missing name/company in row`); return; }
        if (isNaN(quantity) || quantity <= 0)    { errors.push(`Invalid quantity for "${row.medicine_name}"`); return; }
        if (isNaN(unitPrice) || unitPrice < 0)   { errors.push(`Invalid unit_price for "${row.medicine_name}"`); return; }

        results.push({
          medicineName:      row.medicine_name,
          company:           row.company,
          quantity,
          unitPrice,
          totalValue:        quantity * unitPrice,
          isOurManufacturer: row.is_our_manufacturer?.toLowerCase() === 'true',
          date:              new Date(row.date),
        });
      })
      .on('end', () => resolve({ data: results, errors }))
      .on('error', reject);
  });

module.exports = { parseCSV, REQUIRED_COLUMNS };

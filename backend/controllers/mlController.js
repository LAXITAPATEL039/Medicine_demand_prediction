const { spawn } = require('child_process');
const path = require('path');

exports.getPredictions = (req, res) => {
  const scriptPath = path.join(__dirname, '..', 'ml', 'predict.py');
  
  // In a real scenario, we might pass recent sales history as arguments or stdin
  // For now, predict.py uses its internal default logic
  const pythonProcess = spawn('python', [scriptPath]);
  
  let output = '';
  let errorOutput = '';

  pythonProcess.stdout.on('data', (data) => {
    output += data.toString();
  });

  pythonProcess.stderr.on('data', (data) => {
    errorOutput += data.toString();
  });

  pythonProcess.on('close', (code) => {
    if (code !== 0) {
      console.error('Python Script Error:', errorOutput);
      return res.status(500).json({ message: 'Error running ML prediction engine', error: errorOutput });
    }
    
    try {
      // The python script prints exactly one line of JSON
      const result = JSON.parse(output);
      res.json(result);
    } catch (e) {
      console.error('Failed to parse Python output:', output);
      res.status(500).json({ message: 'Invalid response from ML engine' });
    }
  });
};

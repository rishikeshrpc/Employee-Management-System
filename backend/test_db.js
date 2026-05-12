const mysql = require('mysql2');
const connection = mysql.createConnection('mysql://root:mSPTLpIacecbHBIHIaCMtFFivgGGraGb@viaduct.proxy.rlwy.net:56285/railway');

connection.connect((err) => {
  if (err) {
    console.error('error connecting: ' + err.stack);
    return;
  }
  console.log('connected as id ' + connection.threadId);
  connection.end();
});

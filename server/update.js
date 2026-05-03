const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('hospitals.db');

db.run("UPDATE hospitals SET status = 'Ready'", (err) => {
  if (err) console.error(err);
  else console.log("Success");
});

import pkg from "pg";
import env from "dotenv";

env.config();
const {Client}=pkg;
const db = new Client({
    user: process.env.PG_USER,
    host: process.env.PG_HOST,
    database: process.env.PG_DATABASE,
    password: process.env.PG_PASSWORD,
    port: process.env.PG_PORT,
});
db.connect().then(() => {
      console.log("Connected to DB!!");
})
.catch((err) => {
    console.error("DB Connection Error:", err.message);
});
export default db;